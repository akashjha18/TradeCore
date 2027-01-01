# TradeCore — System Design

> **Status:** Phase 01 (Foundation). This document clearly separates **Implemented** functionality from **Planned** architecture.

## 1. Purpose & Engineering Objectives

TradeCore (*Where Precision Meets Performance.*) is a simulated electronic stock exchange and trading platform engineered to demonstrate institutional-grade software design:

- Deterministic, price-time priority (FIFO) order matching
- Strict financial correctness with zero floating-point arithmetic
- Clear domain boundaries suitable for gradual extraction from a modular monolith
- Double-entry virtual ledger with explicit reservation and settlement semantics
- Crash recovery and deterministic replay of persisted commands/events
- Defense-in-depth security, auditability, and observability

All trading uses **virtual currency and simulated securities**. No real-money rails, brokerages, or payment processors are integrated.

## 2. Implementation Status Matrix

| Capability | Phase 01 Status | Target Phase |
|---|---|---|
| Monorepo, Maven multi-module layout, Maven Wrapper | **Implemented** | Phase 01 |
| Pure Java `matching-engine` module boundary (no Spring/JPA/HTTP) | **Implemented (Boundary only)** | Phase 01 / 04 |
| `exchange-api` Spring Boot shell, Actuator, OpenAPI, Problem Details, Security defaults, Correlation IDs, CORS | **Implemented** | Phase 01 |
| PostgreSQL datasource & Flyway migration baseline | **Implemented (Config + Baseline)** | Phase 01 |
| Next.js App Router terminal shell & live `/api/v1/system/status` integration | **Implemented** | Phase 01 |
| Docker Compose (PostgreSQL default; Redis & Kafka behind optional profiles) | **Implemented** | Phase 01 |
| GitHub Actions CI workflow (backend & frontend checks) | **Implemented** | Phase 01 |
| Identity, authentication (JWT/sessions), RBAC | Planned | Phase 02 |
| Virtual wallet, double-entry ledger, reservations, instruments | Planned | Phase 03 |
| Matching engine algorithms, order book, single-writer execution | Planned | Phase 04 |
| Pre-trade risk checks, order management, trade persistence & settlement | Planned | Phase 05 |
| Real-time WebSocket streaming, candlesticks, market simulation | Planned | Phase 06 |
| Kafka, Transactional Outbox, Redis caching, idempotent consumers | Planned | Phase 07 |
| Analytics, watchlists, notifications, admin controls, JMH benchmarks, Prometheus/Grafana | Planned | Phase 08+ |

## 3. High-Level System Architecture

```mermaid
flowchart TB
  subgraph Client["Client Tier"]
    WEB["Next.js Web Terminal (App Router, TypeScript)"]
  end

  subgraph Edge["API & Realtime Tier (exchange-api)"]
    SEC["Spring Security Filter Chain + Correlation ID + CORS"]
    REST["REST Controllers (/api/v1/*)"]
    WS["WebSocket Gateway (Planned)"]
    ACT["Actuator (/actuator/health)"]
  end

  subgraph Domain["Core Application Modules (Modular Monolith)"]
    SYS["System Module (Implemented)"]
    IAM["Identity & Auth (Planned)"]
    WLT["Wallets & Ledger (Planned)"]
    ORD["Order & Risk Management (Planned)"]
    SET["Settlement & Portfolio (Planned)"]
    MKT["Market Data & Sessions (Planned)"]
    AUD["Audit & Outbox Publisher (Planned)"]
  end

  subgraph PureEngine["Pure Java Library (matching-engine)"]
    ME["Per-Instrument Single-Writer Matching Engine (Planned)"]
  end

  subgraph Storage["Data & Messaging Tier"]
    PG[("PostgreSQL (Authoritative Store + Flyway)")]
    RD[("Redis - Optional Profile (Cache / PubSub Only)")]
    KF[("Apache Kafka KRaft - Optional Profile (Event Bus)")]
  end

  WEB -- "HTTPS / JSON" --> SEC
  WEB -. "WSS (Planned)" .-> WS
  SEC --> REST
  SEC --> ACT
  REST --> SYS
  REST -.-> IAM
  REST -.-> ORD
  REST -.-> WLT
  REST -.-> MKT
  ORD -.-> ME
  ME -. "Domain Events" .-> SET
  ME -. "Book / Trade Events" .-> WS
  WLT -.-> PG
  SET -.-> PG
  ORD -.-> PG
  AUD -.-> PG
  SYS -. "Readiness Check" .-> PG
  MKT -. "Ephemeral Read Cache" .-> RD
  AUD -. "Outbox Relay" .-> KF
  KF -. "Idempotent Consumers" .-> MKT
  KF -. "Idempotent Consumers" .-> WS
```

## 4. Module Dependency Relationships

The primary architectural invariant is strict **one-way dependency inversion**: `exchange-api` depends on `matching-engine`, never the reverse.

```mermaid
flowchart LR
  API["backend/exchange-api (Spring Boot 3.5.x)"]
  ME["backend/matching-engine (Pure Java 21)"]
  PG[("PostgreSQL + Flyway")]
  WEB["frontend (Next.js App Router)"]

  WEB -- "REST / JSON" --> API
  API -- "Compile Dependency" --> ME
  API -- "JDBC / JPA" --> PG
  ME -- "Zero Framework Dependencies" --> STD["Java 21 Standard Library"]
```

### Boundary Rules

1. `backend/matching-engine` **must never** import Spring, Jakarta Persistence, Jackson annotations, Servlet APIs, PostgreSQL drivers, Redis clients, or Kafka clients.
2. `backend/exchange-api` translates HTTP DTOs (`BigDecimal` monetary values, ISO timestamps, UUIDs) into validated engine commands using fixed integer ticks and lot quantities.
3. Future modules inside `exchange-api` will communicate via explicit Java interfaces and domain events (in-process first, outbox + Kafka later) so any module can be extracted into a dedicated service without rewriting matching logic.

## 5. Planned Modular Monolith Packages (`com.tradecore`)

To avoid premature complexity, only packages with working Phase 01 code exist today. Future phases will introduce cohesive domain packages inside `exchange-api`:

| Package | Responsibility | Phase |
|---|---|---|
| `com.tradecore.api` | Spring Boot entry point & cross-cutting web bootstrap | **01** |
| `com.tradecore.api.config` | Security, CORS, OpenAPI, Jackson/Web configuration | **01** |
| `com.tradecore.api.filter` | Correlation ID propagation & structured request context | **01** |
| `com.tradecore.api.error` | RFC 9457 Problem Details global exception handler | **01** |
| `com.tradecore.api.system` | System status & version endpoints | **01** |
| `com.tradecore.engine` | Pure Java matching-engine metadata & future domain model | **01 (Stub)** / **04** |
| `com.tradecore.identity` | Users, roles, credentials, token issuance | Planned (02) |
| `com.tradecore.ledger` | Virtual wallets, double-entry accounts, transactions, entries | Planned (03) |
| `com.tradecore.instrument` | Listed securities, tick/lot configs, market sessions | Planned (03) |
| `com.tradecore.order` | Order intake, pre-trade risk, reservations, orchestration | Planned (05) |
| `com.tradecore.settlement` | Trade persistence, clearing, positions, balance finalization | Planned (05) |
| `com.tradecore.marketdata` | Order book snapshots, tickers, OHLCV bars, WebSocket feed | Planned (06) |
| `com.tradecore.outbox` | Transactional outbox table, relay worker, idempotency registry | Planned (07) |
| `com.tradecore.audit` | Append-only security and administrative audit logs | Planned (02+) |

## 6. Key Engineering Trade-Offs

- **Modular Monolith over Microservices:** Microservices add distributed transactions, network latency, and operational drag before domain boundaries stabilize. A strictly bounded modular monolith provides single-transaction consistency for reservations and outbox writes while keeping future extraction straightforward.
- **PostgreSQL as Single Source of Truth:** Redis and Kafka improve read fan-out and asynchronous decoupling, never authoritative financial truth.
- **Tick/Lot Integers Inside the Engine vs. `BigDecimal` at Boundaries:** Prevents floating-point rounding drift and removes allocation overhead inside hot matching paths.
- **Correctness over Raw Throughput:** Synchronous durability of order intents and atomic financial ledger entries take priority over synthetic nanosecond benchmarks.
