# TradeCore — Development Roadmap

> **Current Phase:** Phase 01 — Project Foundation & Engineering Architecture

## Phase Breakdown

### Phase 01 — Foundation & Engineering Architecture *(Current)*
- Monorepo layout (`backend/`, `frontend/`, `infrastructure/`, `docs/`, `scripts/`, `.github/`)
- Maven multi-module Java 21 project with pure Java `matching-engine` boundary and Spring Boot `exchange-api`
- PostgreSQL + Flyway baseline configuration
- Security defaults, Problem Details error handling, Correlation IDs, CORS, OpenAPI, Actuator
- Next.js App Router institutional dark UI shell with live system-status integration
- Docker Compose (PostgreSQL default; Redis & Kafka behind optional profiles)
- GitHub Actions CI workflow, ADRs, system/database/matching-engine documentation

### Phase 02 — Identity, Authentication & Audit Logging
- User registration, login, password hashing (Argon2id/bcrypt), RBAC (`TRADER`, `ADMIN`, `AUDITOR`)
- Token issuance and refresh flow, revocation strategy
- Append-only `audit_logs` table and security event recording
- Auth UI screens and protected route guards in Next.js

### Phase 03 — Instruments, Virtual Wallets & Double-Entry Ledger
- Securities & instruments catalog with tick/lot sizes and market sessions
- Virtual wallet provisioning and simulated funding faucet (explicitly virtual)
- Immutable double-entry ledger (`ledger_accounts`, `ledger_transactions`, `ledger_entries`)
- Automated balance-vs-ledger reconciliation job

### Phase 04 — Pure Java Deterministic Order Matching Engine
- Immutable commands/events, `long` price-tick & quantity representations
- `OrderBook` (price-time priority FIFO bids/asks), `LIMIT` & `MARKET` matching
- Full/partial fills, cancellation, self-trade prevention, overflow guards
- Deterministic command replay & comprehensive property/unit test suite

### Phase 05 — Order Management, Pre-Trade Risk & Settlement
- Single-writer per-instrument execution lanes bridged into `exchange-api`
- Atomic reservation locking for BUY cash and SELL shares (preventing overspending/short selling)
- Idempotency-Key enforcement, trade persistence, ledger settlement, price-improvement refunds
- Portfolio positions & live order lifecycle views in Next.js

### Phase 06 — Real-Time Market Data, WebSocket Streaming & Charting
- Spring WebSocket streaming for order book L2 snapshots/deltas, trades, and account fills
- OHLCV candlestick aggregation and historical queries
- TradingView Lightweight Charts integration on `/trade` and `/markets`
- Controlled virtual market simulator (clearly labeled simulated activity)

### Phase 07 — Event-Driven Scaling (Outbox, Kafka & Redis)
- Transactional Outbox table + relay worker to Apache Kafka (KRaft)
- Idempotent consumer deduplication and dead-letter handling
- Redis read-through caching and distributed rate limiting (non-authoritative)

### Phase 08 — Observability, Analytics & Performance Engineering
- Micrometer + Prometheus metrics + Grafana dashboards
- JMH benchmarks for `matching-engine` hot paths
- Trading analytics (PnL, fill quality, latency histograms), watchlists, notifications, admin controls
- Containerized multi-stage Docker builds and AWS deployment blueprints
