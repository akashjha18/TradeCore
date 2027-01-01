# TradeCore — Order Lifecycle & Transaction Boundaries

> **Status:** Design Specification (Phase 01). No orders, wallets, or settlements are processed yet.

## 1. Order Lifecycle State Machine

```mermaid
stateDiagram-v2
  [*] --> PENDING_VALIDATION: Client submits order
  PENDING_VALIDATION --> REJECTED: Invalid params / risk / insufficient funds
  PENDING_VALIDATION --> ACCEPTED: Reservation locked & command persisted

  ACCEPTED --> OPEN: Enqueued & resting on order book
  ACCEPTED --> PARTIALLY_FILLED: Immediate partial match on entry
  ACCEPTED --> FILLED: Immediate full match on entry
  ACCEPTED --> CANCELED: Market order unfilled remainder or STP

  OPEN --> PARTIALLY_FILLED: Trade executed (remainingQty > 0)
  OPEN --> FILLED: Trade executed (remainingQty == 0)
  OPEN --> CANCEL_PENDING: Cancel requested
  OPEN --> EXPIRED: Session close (DAY TIF)

  PARTIALLY_FILLED --> PARTIALLY_FILLED: Additional partial fill
  PARTIALLY_FILLED --> FILLED: Final fill completes quantity
  PARTIALLY_FILLED --> CANCEL_PENDING: Cancel remaining quantity
  PARTIALLY_FILLED --> EXPIRED: Session close (DAY TIF)

  CANCEL_PENDING --> CANCELED: Engine confirms removal & releases reserve
  CANCEL_PENDING --> FILLED: Filled before cancel reached writer lane

  REJECTED --> [*]
  CANCELED --> [*]
  EXPIRED --> [*]
  FILLED --> [*]
```

## 2. Order Submission Sequence

```mermaid
sequenceDiagram
  autonumber
  actor Client
  participant API as exchange-api (REST)
  participant Risk as Pre-Trade Risk & Wallet
  participant DB as PostgreSQL
  participant Eng as Matching Engine (Instrument Lane)

  Client->>API: POST /api/v1/orders (Idempotency-Key)
  API->>API: Authenticate, validate DTO, convert BigDecimal -> ticks/lots
  API->>DB: BEGIN TX
  API->>DB: Check Idempotency-Key uniqueness
  Risk->>DB: Lock wallet/position row (SELECT ... FOR UPDATE)
  Risk->>DB: Verify available cash (BUY) or shares (SELL)
  Risk->>DB: Insert reservation + order (ACCEPTED) + outbox command
  API->>DB: COMMIT TX
  API->>Eng: Dispatch immutable PlaceOrderCommand
  API-->>Client: 202 Accepted (orderId, status=ACCEPTED)
```

## 3. Trade Execution & Settlement Sequence

```mermaid
sequenceDiagram
  autonumber
  participant Eng as Matching Engine (Single Writer)
  participant Adapter as Execution Adapter
  participant DB as PostgreSQL
  participant Outbox as Outbox Relay (Planned: Kafka)
  participant WS as WebSocket Broadcaster (Planned)

  Eng->>Eng: Price-time match (FIFO)
  Eng->>Adapter: Emit TradeExecutedEvent (unique matchSeq)
  Adapter->>DB: BEGIN TX
  Adapter->>DB: Insert trade (UNIQUE instrument_id + match_seq)
  Adapter->>DB: Update maker & taker orders (remainingQty, status)
  Adapter->>DB: Create balanced double-entry ledger_transaction & entries
  Adapter->>DB: Consume reservations & update positions atomically
  Adapter->>DB: Refund unused buyer cash reserve (if fillPrice < limitPrice)
  Adapter->>DB: Insert outbox_events (TRADE_EXECUTED, BOOK_UPDATED)
  Adapter->>DB: COMMIT TX
  Outbox-->>WS: Publish committed trade & book delta
```

## 4. Transaction Boundaries & Consistency Guarantees

| Boundary | Mechanism | Invariant Protected |
|---|---|---|
| Order Intake + Fund/Share Reservation | Single PostgreSQL ACID transaction | Prevents overspending, unauthorized short selling, and duplicate submissions via `Idempotency-Key`. |
| Matching Step | Single-writer in-memory instrument lane | Guarantees deterministic FIFO sequencing with zero lock races on the order book. |
| Trade Persistence + Ledger Settlement | Single PostgreSQL ACID transaction per execution batch | Guarantees balanced double-entry ledger, idempotent trade insert, and atomic reservation consumption. |
| Event Publication | Transactional Outbox in same DB transaction | Prevents "DB committed, Kafka publish lost" divergence. Consumers deduplicate by `event_id`. |

## 5. Price Improvement & Reservation Release

- For a **BUY LIMIT** order of quantity $Q$ at limit price $P_{\text{limit}}$, TradeCore reserves $Q \times P_{\text{limit}}$ (plus any simulated fee cap) before matching.
- If the order executes at a better price $P_{\text{fill}} < P_{\text{limit}}$, the settlement transaction debits only $Q_{\text{fill}} \times P_{\text{fill}}$ and **releases the price-improvement surplus** $Q_{\text{fill}} \times (P_{\text{limit}} - P_{\text{fill}})$ back to available cash.
- For a **MARKET BUY** order, reservation uses a configurable protective collar (e.g., reference price + percentage band) and any unspent remainder is released upon completion or cancellation.
