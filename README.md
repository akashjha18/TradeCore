# TradeCore

**Where Precision Meets Performance.**

TradeCore is a simulated electronic stock exchange and trading platform engineered to demonstrate institutional-grade software architecture, deterministic order matching, financial transaction integrity, and full-stack engineering rigor.

> **Simulated Trading Disclaimer:** All trading inside TradeCore uses **virtual currency and simulated securities**. TradeCore does not integrate real-money trading, brokerage execution, or payment processing.

---

## Current Status — Phase 01 (Foundation & Engineering Architecture)

This repository currently contains the **Phase 01 foundation** only. Matching algorithms, authentication, wallets, ledger posting, order execution, and WebSocket market streaming are intentionally **not implemented yet**.

| Component | Status |
|---|---|
| Monorepo structure & environment configuration | Implemented |
| `backend/matching-engine` (pure Java 21 module boundary, zero Spring/JPA deps) | Implemented (metadata boundary only) |
| `backend/exchange-api` (Spring Boot 3.5.16 shell, Security defaults, Problem Details, Correlation IDs, CORS, OpenAPI, Actuator) | Implemented |
| PostgreSQL datasource & Flyway baseline migration (`V1__baseline_schema_metadata.sql`) | Implemented |
| `frontend/` (Next.js App Router, strict TypeScript, institutional dark UI shell, live API status) | Implemented |
| Docker Compose (PostgreSQL default; Redis & Kafka KRaft behind optional profiles) | Implemented |
| GitHub Actions CI workflow (backend & frontend verification) | Implemented |
| Architecture, database, matching-engine docs & ADRs | Implemented |
| Auth, wallets, double-entry ledger, order matching, WebSockets, Kafka/Redis | Planned (Phases 02–08) |

---

## Problem Statement & Engineering Objectives

Most trading portfolio projects are basic CRUD wrappers around mock price feeds using floating-point arithmetic. TradeCore is designed to solve real financial engineering problems:

- **Deterministic Matching:** Single-writer per-instrument execution lanes delivering reproducible FIFO price-time priority and replayable event logs.
- **Exact Financial Arithmetic:** Zero `float` or `double`. `BigDecimal` / `NUMERIC(20, 6)` at API and persistence boundaries; integer price ticks and lots inside the matching core.
- **Authoritative Double-Entry Ledger:** PostgreSQL as the sole source of truth for balances, reservations, trades, and positions. Redis and Kafka are never authoritative for financial state.
- **Pragmatic Modular Monolith:** Strict compile-time isolation for `matching-engine` and clean internal module boundaries allowing gradual extraction into independent services later.
- **Defense in Depth:** Default-deny Spring Security, restricted Actuator exposure, sanitized correlation IDs, RFC 9457 Problem Details error handling, and append-only audit design.

---

## Architecture Overview

```text
Next.js Terminal (App Router, TypeScript)
        │  HTTPS / JSON (REST)
        ▼
exchange-api (Spring Boot 3.5.16 Modular Monolith)
  ├── Spring Security (Default-Deny) + Correlation ID + CORS
  ├── System API (/api/v1/system/*) & Actuator (/actuator/health)
  ├── Flyway + PostgreSQL (Authoritative Store)
  └── Compile Dependency (one-way) ──► matching-engine (Pure Java 21)

Optional Future Infrastructure (Docker Compose Profiles):
  ├── Redis 7.4 (cache / rate limiting only — never authoritative)
  └── Apache Kafka 3.9 KRaft (event streaming via Transactional Outbox)
```

Detailed documentation lives under [`docs/`](docs/):

- [`docs/architecture/SYSTEM_DESIGN.md`](docs/architecture/SYSTEM_DESIGN.md)
- [`docs/architecture/MATCHING_ENGINE_DESIGN.md`](docs/architecture/MATCHING_ENGINE_DESIGN.md)
- [`docs/architecture/ORDER_LIFECYCLE.md`](docs/architecture/ORDER_LIFECYCLE.md)
- [`docs/architecture/SECURITY_MODEL.md`](docs/architecture/SECURITY_MODEL.md)
- [`docs/database/DATABASE_DESIGN.md`](docs/database/DATABASE_DESIGN.md)
- [`docs/api/API_OVERVIEW.md`](docs/api/API_OVERVIEW.md)
- [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md)
- ADRs: [`001-modular-monolith`](docs/adr/001-modular-monolith.md) · [`002-financial-precision`](docs/adr/002-financial-precision.md) · [`003-deterministic-order-matching`](docs/adr/003-deterministic-order-matching.md) · [`004-event-delivery-and-consistency`](docs/adr/004-event-delivery-and-consistency.md)

---

## Technology Stack

### Backend (Active in Phase 01)
- Java 21 LTS · Spring Boot `3.5.16` · Maven Wrapper (`3.3.2` / Maven `3.9.16`)
- Spring Web · Spring Security `6.5.11` · Spring Data JPA / Hibernate `6.6.53.Final`
- Bean Validation · Spring Boot Actuator · Spring WebSocket (starter included for Phase 06)
- PostgreSQL driver `42.7.11` · Flyway `11.7.2` · SpringDoc OpenAPI `2.10.3`
- JUnit Jupiter `5.12.2` · Mockito `5.17.0` · Testcontainers `1.21.4`

### Frontend (Active in Phase 01)
- Next.js `15.5.31` (App Router) · React `19.1.1` · TypeScript `5.9.3` (strict)
- Tailwind CSS `4.3.5` · shadcn/ui primitives (`class-variance-authority`, `clsx`, `tailwind-merge`)
- Lucide React · TanStack Query · Zustand · Zod

### Planned Stack (Added When Needed)
- TradingView Lightweight Charts & React Hook Form (Phases 05–06)
- Redis `7.4.2`, Apache Kafka `3.9.0` (KRaft), Transactional Outbox (Phase 07)
- JMH Benchmarking, Micrometer, Prometheus, Grafana (Phase 08)

---

## Repository Structure

```text
TradeCore/
├── backend/
│   ├── pom.xml                       # Parent POM (Java 21, Spring Boot 3.5.16)
│   ├── mvnw / mvnw.cmd               # Apache Maven Wrapper
│   ├── .mvn/wrapper/
│   ├── matching-engine/              # Pure Java 21 module (zero framework deps)
│   └── exchange-api/                 # Spring Boot modular monolith API
├── frontend/                         # Next.js App Router + strict TypeScript UI
├── infrastructure/
│   └── docker/                       # Container infrastructure notes
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── database/
│   └── api/
├── scripts/                          # Cross-platform environment check scripts
├── .github/workflows/ci.yml          # GitHub Actions CI (backend + frontend)
├── docker-compose.yml                # PostgreSQL default; Redis/Kafka profiles
├── .env.example                      # Safe local development variable template
├── .editorconfig
└── .gitignore
```

---

## Local Setup

### Prerequisites

- **JDK 21 LTS** (required to compile and run `backend/`)
- **Node.js 20+** and **npm** (for `frontend/`)
- **Docker & Docker Compose** (recommended for PostgreSQL; optional if running a local PostgreSQL 17/18 instance)
- **Git**

Run the environment check script first:

```powershell
# Windows PowerShell
.\scripts\check-env.ps1
```

```bash
# Linux / macOS
bash scripts/check-env.sh
```

### 1. Environment Configuration

Copy the template and replace placeholder local passwords (never commit `.env`):

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# Linux / macOS
cp .env.example .env
```

### 2. Start PostgreSQL

```powershell
# Windows PowerShell (PostgreSQL only — default Phase 01 service)
docker compose up -d
docker compose ps

# Optional future profiles (not needed in Phase 01)
docker compose --profile redis up -d
docker compose --profile kafka up -d
```

```bash
# Linux / macOS
docker compose up -d
docker compose ps
```

### 3. Build & Run Backend

```powershell
# Windows PowerShell
cd backend
.\mvnw.cmd verify
.\mvnw.cmd -pl exchange-api spring-boot:run
```

```bash
# Linux / macOS
cd backend
./mvnw verify
./mvnw -pl exchange-api spring-boot:run
```

### 4. Build & Run Frontend

```powershell
# Windows PowerShell
cd frontend
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

```bash
# Linux / macOS
cd frontend
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

---

## Available Endpoints & Routes

### Backend (`http://localhost:8080`)
- `GET /api/v1/system/status` — Safe service, DB, and matching-engine status
- `GET /api/v1/system/version` — Application and matching-engine boundary metadata
- `GET /actuator/health` — Public health probe (details hidden)
- `GET /swagger-ui.html` — OpenAPI UI (`dev` profile only)

All other endpoints are protected by default and return `401 Unauthorized` as RFC 9457 Problem Details.

### Frontend (`http://localhost:3000`)
- `/` — Product overview, architecture pillars, live backend connectivity card, route matrix
- `/trade`, `/markets`, `/portfolio`, `/orders` — Clearly labeled planned-feature views

---

## Testing Instructions

- **Backend unit & slice tests:** `.\mvnw.cmd verify` (Windows) or `./mvnw verify` (Linux/macOS).
  - `matching-engine` tests verify metadata immutability and assert Spring is absent from the classpath.
  - `exchange-api` tests cover `/api/v1/system/status`, `/api/v1/system/version`, correlation ID sanitization, default-deny security (`401`), CORS allowlist, and Problem Details error sanitization.
  - `PostgresFlywayIntegrationTest` uses Testcontainers (`@Testcontainers(disabledWithoutDocker = true)`) and executes automatically when Docker is available.
- **Frontend checks:** `npm run typecheck`, `npm run lint`, `npm run build` inside `frontend/`.

---

## Known Limitations (Phase 01)

- No authentication, user accounts, virtual wallets, order matching algorithms, trades, or WebSocket feeds are implemented yet.
- Protected endpoints reject anonymous calls with `401 Unauthorized` until Phase 02 introduces identity/authentication.
- No production deployment manifests or Dockerfiles for the application services are included yet.
- TradeCore is a portfolio/learning engineering project and is not production-hardened or licensed for real-money trading.
