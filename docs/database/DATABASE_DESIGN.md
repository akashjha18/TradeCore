# TradeCore — Database Design

> **Status:** Design Specification (Phase 01). Only Flyway baseline setup is included in Phase 01 — **no speculative domain tables are migrated yet.**

## 1. Migration & Consistency Strategy

- **Authoritative Tool:** Flyway (`spring.flyway.enabled=true`).
- **Hibernate DDL:** Strictly `spring.jpa.hibernate.ddl-auto=validate` (never `create`, `create-drop`, or `update` in production or shared environments).
- **Authoritative Store:** PostgreSQL is the sole authoritative store for balances, ledger entries, orders, trades, positions, and audit logs. Redis is never authoritative.
- **Monetary Precision:** All persisted monetary amounts use `NUMERIC(20, 6)` (exact decimal, zero floating-point). Share/unit quantities use `BIGINT` (integer units) or `NUMERIC(20, 6)` if fractional units are ever enabled. Integer tick prices inside the engine map cleanly to `NUMERIC(20, 6)` via `instrument.tick_size`.

## 2. Proposed Entity-Relationship Diagram (Planned Phases 02–07)

```mermaid
erDiagram
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : assigned
  users ||--o{ wallets : owns
  users ||--o{ orders : submits
  users ||--o{ positions : holds
  users ||--o{ audit_logs : triggers

  wallets ||--o{ ledger_accounts : links
  ledger_accounts ||--o{ ledger_entries : records
  ledger_transactions ||--|{ ledger_entries : contains

  instruments ||--o{ orders : traded_in
  instruments ||--o{ trades : executed_in
  instruments ||--o{ positions : tracks
  instruments ||--o{ market_events : emits

  orders ||--o{ reservations : secures
  orders ||--o{ trades : maker_or_taker

  users {
    uuid id PK
    varchar email UK
    varchar username UK
    varchar password_hash
    varchar status
    timestamptz created_at
    timestamptz updated_at
  }

  roles {
    uuid id PK
    varchar code UK
    varchar description
  }

  user_roles {
    uuid user_id PK,FK
    uuid role_id PK,FK
    timestamptz granted_at
  }

  wallets {
    uuid id PK
    uuid user_id FK
    char currency
    numeric available_balance
    numeric reserved_balance
    bigint version
    timestamptz created_at
    timestamptz updated_at
  }

  ledger_accounts {
    uuid id PK
    uuid wallet_id FK
    varchar account_code UK
    varchar account_type
    char currency
    timestamptz created_at
  }

  ledger_transactions {
    uuid id PK
    varchar idempotency_key UK
    varchar tx_type
    varchar reference_type
    uuid reference_id
    timestamptz posted_at
  }

  ledger_entries {
    uuid id PK
    uuid transaction_id FK
    uuid account_id FK
    varchar direction
    numeric amount
    char currency
    timestamptz created_at
  }

  instruments {
    uuid id PK
    varchar symbol UK
    varchar name
    varchar exchange_code
    char quote_currency
    numeric tick_size
    bigint lot_size
    varchar status
    timestamptz created_at
  }

  orders {
    uuid id PK
    uuid user_id FK
    uuid instrument_id FK
    varchar idempotency_key UK
    varchar side
    varchar order_type
    varchar time_in_force
    numeric limit_price
    bigint limit_price_ticks
    bigint quantity
    bigint filled_quantity
    bigint remaining_quantity
    bigint engine_sequence
    varchar status
    timestamptz created_at
    timestamptz updated_at
  }

  trades {
    uuid id PK
    uuid instrument_id FK
    uuid buy_order_id FK
    uuid sell_order_id FK
    bigint match_sequence
    numeric execution_price
    bigint execution_price_ticks
    bigint quantity
    numeric notional_amount
    timestamptz executed_at
  }

  reservations {
    uuid id PK
    uuid order_id FK
    uuid wallet_id FK
    uuid position_id FK
    varchar asset_type
    numeric reserved_amount
    numeric consumed_amount
    numeric released_amount
    varchar status
    timestamptz created_at
    timestamptz updated_at
  }

  positions {
    uuid id PK
    uuid user_id FK
    uuid instrument_id FK
    bigint available_quantity
    bigint reserved_quantity
    numeric avg_entry_price
    bigint version
    timestamptz updated_at
  }

  market_events {
    uuid id PK
    uuid instrument_id FK
    bigint sequence_number
    varchar event_type
    jsonb payload
    timestamptz occurred_at
  }

  outbox_events {
    uuid id PK
    varchar aggregate_type
    uuid aggregate_id
    varchar event_type
    jsonb payload
    varchar status
    int retry_count
    timestamptz created_at
    timestamptz published_at
  }

  audit_logs {
    uuid id PK
    uuid actor_user_id FK
    varchar action
    varchar resource_type
    varchar resource_id
    varchar correlation_id
    jsonb metadata
    timestamptz created_at
  }
```

## 3. Double-Entry Ledger Model

Every movement of virtual value must be recorded as an immutable `ledger_transaction` containing two or more `ledger_entries` (`DEBIT` and `CREDIT`).

- **Fundamental Invariant:** For every `transaction_id` and `currency`, $\sum \text{DEBIT} = \sum \text{CREDIT}$.
- **Account Types:**
  - `USER_CASH_AVAILABLE` (liability from exchange's perspective)
  - `USER_CASH_RESERVED` (escrowed cash locked for open BUY orders)
  - `EXCHANGE_CLEARING` (transient clearing account during settlement)
  - `EXCHANGE_FEE_REVENUE` (simulated trading fees, if enabled)
  - `SYSTEM_VIRTUAL_ISSUANCE` (source account for simulated initial deposits)
- **Immutability:** Posted `ledger_transactions` and `ledger_entries` are **never updated or deleted**. Corrections are posted as compensating reversal transactions.
- **Reconciliation Check:** A scheduled invariant job can continuously verify that `wallets.available_balance` and `wallets.reserved_balance` match the net sum of posted `ledger_entries`.

## 4. Planned Table Constraints & Indexes

| Table | Critical Constraints | Key Indexes |
|---|---|---|
| `wallets` | `UNIQUE (user_id, currency)`, `CHECK (available_balance >= 0)`, `CHECK (reserved_balance >= 0)` | `(user_id)` |
| `ledger_transactions` | `UNIQUE (idempotency_key)` | `(reference_type, reference_id)`, `(posted_at)` |
| `ledger_entries` | `CHECK (amount > 0)`, `CHECK (direction IN ('DEBIT','CREDIT'))` | `(transaction_id)`, `(account_id, created_at)` |
| `instruments` | `UNIQUE (symbol)`, `CHECK (tick_size > 0)`, `CHECK (lot_size > 0)` | `(status, symbol)` |
| `orders` | `UNIQUE (user_id, idempotency_key)`, `CHECK (quantity > 0)`, `CHECK (filled_quantity >= 0)`, `CHECK (remaining_quantity >= 0)`, `CHECK (filled_quantity + remaining_quantity = quantity)` | `(user_id, status, created_at DESC)`, `(instrument_id, status, engine_sequence)` |
| `trades` | `UNIQUE (instrument_id, match_sequence)`, `CHECK (quantity > 0)`, `CHECK (execution_price > 0)`, `CHECK (buy_order_id <> sell_order_id)` | `(instrument_id, executed_at DESC)`, `(buy_order_id)`, `(sell_order_id)` |
| `reservations` | `CHECK (reserved_amount >= 0)`, `CHECK (consumed_amount + released_amount <= reserved_amount)` | `(order_id)`, `(status)` |
| `positions` | `UNIQUE (user_id, instrument_id)`, `CHECK (available_quantity >= 0)`, `CHECK (reserved_quantity >= 0)` | `(user_id)` |
| `market_events` | `UNIQUE (instrument_id, sequence_number)` | `(instrument_id, sequence_number)` |
| `outbox_events` | `CHECK (retry_count >= 0)` | Partial index `WHERE status = 'PENDING' ORDER BY created_at` |
| `audit_logs` | Append-only (revoke UPDATE/DELETE for app role in production) | `(actor_user_id, created_at DESC)`, `(correlation_id)` |

## 5. Phase 01 Migration Baseline

In Phase 01, `backend/exchange-api/src/main/resources/db/migration/V1__baseline_schema_metadata.sql` establishes a minimal, non-speculative Flyway migration (`system_schema_info` table containing a single schema initialization marker) so Flyway execution, PostgreSQL connectivity, and baseline migration validation can be verified cleanly without creating unused domain tables.
