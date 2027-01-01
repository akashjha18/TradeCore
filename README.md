# TradeCore

**Where Precision Meets Performance.**

TradeCore is a simulated electronic stock exchange and trading platform engineered to demonstrate institutional-grade software architecture, deterministic order matching, financial transaction integrity, and full-stack engineering rigor.

> **Simulated Trading Disclaimer:** All trading inside TradeCore uses **virtual currency and simulated securities**. TradeCore does not integrate real-money trading, brokerage execution, or payment processing.

---

## Current Status — Phase 01.5 (Foundation Stabilization & Verification)

TradeCore's Phase 01 foundation is in place and verified in GitHub Actions CI (Java 21 + real PostgreSQL 17 Testcontainers). Matching algorithms, authentication, wallets, ledger posting, order execution, and WebSocket market streaming are intentionally **not implemented yet**.

| Component | Status |
|---|---|
| Monorepo structure & environment configuration | Implemented |
| `backend/matching-engine` (pure Java 21 module boundary, zero Spring/JPA deps) | Implemented (boundary only) |
| `backend/exchange-api` (Spring Boot 3.5.16, Security defaults, Problem Details, Correlation IDs, CORS, OpenAPI, Actuator) | Implemented |
| PostgreSQL datasource & Flyway baseline migration (`V1__baseline_schema_metadata.sql`) | Implemented (CI-verified on PG 17) |
| `frontend/` (Next.js 15.5.31 App Router, strict TypeScript, dark terminal shell, live API status) | Implemented (`npm audit`: 0 vulnerabilities) |
| Docker Compose (PostgreSQL 17 default; Redis & Kafka KRaft behind optional profiles) | Implemented |
| GitHub Actions CI (Java 21, non-skippable Testcontainers check, Compose validation, frontend checks) | Implemented |
| Architecture, database, matching-engine docs & ADRs | Implemented |
| Auth, wallets, double-entry ledger, order matching, WebSockets, Kafka/Redis | Planned (Phases 02–08) |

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

Detailed documentation under [`docs/`](docs/):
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

### Backend
- Java 21 LTS · Spring Boot `3.5.16` · Apache Maven Wrapper `3.3.2` (Maven `3.9.16`)
- Spring Web · Spring Security `6.5.11` · Spring Data JPA / Hibernate `6.6.53.Final`
- Bean Validation · Spring Boot Actuator · Spring WebSocket (starter included for Phase 06)
- PostgreSQL JDBC `42.7.11` · Flyway `11.7.2` · SpringDoc OpenAPI `2.10.3`
- JUnit Jupiter `5.12.2` · Mockito `5.17.0` · Testcontainers `1.21.4`

### Frontend
- Next.js `15.5.31` (App Router) · React `19.1.1` · TypeScript `5.9.3` (strict)
- Tailwind CSS `4.3.5` · shadcn/ui primitives · Lucide React
- TanStack Query `5.90.5` · Zustand `5.0.8` · Zod `4.6.7`
- `postcss` pinned to `8.5.35` via `overrides` to resolve upstream CVEs in Next 15's bundled copy.

### Planned Stack (Added When Needed)
- TradingView Lightweight Charts & React Hook Form (Phases 05–06)
- Redis `7.4.2`, Apache Kafka `3.9.0` (KRaft), Transactional Outbox (Phase 07)
- JMH Benchmarking, Micrometer, Prometheus, Grafana (Phase 08)

---

## Local Setup

### Prerequisites

1. **Java 21 LTS (Eclipse Temurin recommended)**
   On Windows (requires approval/elevation if installing system-wide):
   ```powershell
   winget install --id EclipseAdoptium.Temurin.21.JDK -e
   ```
   Configure `JAVA_HOME` for the current PowerShell session (does not modify global settings):
   ```powershell
   $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.x.x-hotspot"
   $env:Path = "$env:JAVA_HOME\bin;$env:Path"
   java -version
   javac -version
   ```
2. **Node.js 20+** and **npm**
3. **PostgreSQL** — choose **Mode A (Native PG 18)** or **Mode B (Docker PG 17)** below.
4. **Docker Desktop** (optional on Windows; requires WSL 2 + hardware virtualization) — needed for Compose and local Testcontainers runs.

Verify local tooling:
```powershell
.\scripts\check-env.ps1   # Windows PowerShell
bash scripts/check-env.sh # Linux / macOS
```

---

### Database Setup (Choose Mode A or Mode B)

#### Mode A — Native PostgreSQL 18 (Recommended if PG 18 is Already Running)
Do **not** use the `postgres` superuser account as the application runtime user. Run [`scripts/setup-tradecore-db.sql`](scripts/setup-tradecore-db.sql) interactively via `psql` or pgAdmin using a strong local password to create:
- Restricted role `tradecore_user` (`NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION`)
- Dedicated database `tradecore` owned by `tradecore_user`

#### Mode B — Containerized PostgreSQL 17 (Docker Compose)
If native PostgreSQL is already bound to port `5432`, map the container to host port `5433` to avoid port conflicts:

```powershell
# Windows PowerShell
$env:POSTGRES_HOST_PORT = "5433"
docker compose config --quiet
docker compose up -d
docker compose ps
```

```bash
# Linux / macOS
POSTGRES_HOST_PORT=5433 docker compose config --quiet
POSTGRES_HOST_PORT=5433 docker compose up -d
docker compose ps
```

*(Redis and Kafka remain behind optional profiles: `--profile redis` and `--profile kafka`.)*

---

### Environment Variable Loading

> **Important:** Spring Boot does **not** automatically read a root-level `.env` file.

Copy `.env.example` to `.env`, replace placeholder passwords (never commit `.env`), and load the variables into your shell before starting `exchange-api`:

```powershell
# Windows PowerShell — load .env into current session
Get-Content .env | Where-Object { $_ -and $_ -notmatch '^\s*#' } | ForEach-Object {
    $k, $v = $_ -split '=', 2
    [System.Environment]::SetEnvironmentVariable($k.Trim(), $v.Trim(), 'Process')
}
```

```bash
# Linux / macOS
set -a
source .env
set +a
```

---

### Build & Run Backend

> **Multi-module note:** Do **not** run `.\mvnw.cmd -pl exchange-api -am spring-boot:run` — Maven attempts to execute `spring-boot:run` against the parent POM and pure-Java `matching-engine` module and fails (`Unable to find a suitable main class`). Always package the reactor first and run the executable `exchange-api` JAR.

```powershell
# Windows PowerShell
cd backend
.\mvnw.cmd --version
.\mvnw.cmd clean verify
java -jar exchange-api\target\exchange-api-0.1.0-SNAPSHOT.jar
```

```bash
# Linux / macOS
cd backend
./mvnw --version
./mvnw clean verify
java -jar exchange-api/target/exchange-api-0.1.0-SNAPSHOT.jar
```

If another local process already occupies port `8080`, override `SERVER_PORT` (and set `NEXT_PUBLIC_API_BASE_URL` in `frontend/.env.local` to match):
```powershell
$env:SERVER_PORT = "8081"
```

> **Windows PATH note:** If JDK 17 remains on Machine `PATH` (preserved intentionally), new PowerShell terminals may resolve `java` to JDK 17 unless you prepend `$env:JAVA_HOME\bin` in the session. The Maven Wrapper (`.\mvnw.cmd`) reads `JAVA_HOME` directly and automatically uses JDK 21.

---

### Verify Flyway Migrations

After starting `exchange-api` against PostgreSQL, confirm the baseline migration ran cleanly:

```sql
SELECT installed_rank, version, description, success
FROM flyway_schema_history
ORDER BY installed_rank;

SELECT * FROM system_schema_info;
```

Restarting `exchange-api` must **not** re-execute `V1__baseline_schema_metadata.sql`.

---

### Build & Run Frontend

```powershell
cd frontend
npm ci
npm run typecheck
npm run lint
npm run build
npm run dev
```

---

## Available Endpoints & Routes

### Backend (`http://localhost:8080` or custom `SERVER_PORT`)
- `GET /api/v1/system/status` — Safe service, DB, and matching-engine status
- `GET /api/v1/system/version` — Application and matching-engine boundary metadata
- `GET /actuator/health` — Public health probe (`show-details: never`)
- `GET /swagger-ui.html` — OpenAPI UI (`dev` profile only)

All other endpoints are protected by default and return `401 Unauthorized` as RFC 9457 Problem Details.

### Frontend (`http://localhost:3000`)
- `/` — Product overview, architecture pillars, live backend connectivity card, route matrix
- `/trade`, `/markets`, `/portfolio`, `/orders` — Clearly labeled planned-feature views

---

## Testing Instructions

- **Backend unit & slice tests:** `.\mvnw.cmd clean verify` (requires JDK 21 LTS).
  - `matching-engine` verifies metadata immutability and asserts Spring is absent from the classpath.
  - `exchange-api` covers `/api/v1/system/status` (including no leaked secret keys), `/api/v1/system/version`, correlation ID sanitization, default-deny `401`, CORS allowlist, and Problem Details error sanitization.
- **PostgreSQL / Flyway Testcontainers test (`PostgresFlywayIntegrationTest`):**
  - Uses `@Testcontainers(disabledWithoutDocker = true)` so local Docker-less workstations do not crash.
  - GitHub Actions CI explicitly asserts `skipped="0"` on the Surefire XML report so integration tests can never silently pass by skipping.
- **Frontend checks:** `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm audit`.

---

## Troubleshooting

- **`release version 21 not supported`:** Ensure `JAVA_HOME` points to JDK 21 LTS and re-run `.\mvnw.cmd --version`.
- **Port `5432` already in use:** Use Mode A (native PG 18) or start Docker Compose with `POSTGRES_HOST_PORT=5433`.
- **Port `8080` already in use:** Check `Get-NetTCPConnection -LocalPort 8080`, then launch with `$env:SERVER_PORT = "8081"` (do not terminate unrelated system services).
- **`Unable to find a suitable main class` on `spring-boot:run`:** Do not pass `-am` with `spring-boot:run`. Run `.\mvnw.cmd clean verify` then `java -jar exchange-api\target\exchange-api-0.1.0-SNAPSHOT.jar` from `backend/`.
- **Frontend shows `API OFFLINE`:** Ensure `exchange-api` is running, CORS allows `http://localhost:3000`, and `NEXT_PUBLIC_API_BASE_URL` matches `SERVER_PORT`.
- **Flyway unsupported database warning on PostgreSQL 18:** Spring Boot `3.5.16` bundles Flyway `11.7.2`. If native PostgreSQL 18 reports an unsupported version error upon live connection, bump Flyway to the smallest PostgreSQL 18-compatible release in `backend/pom.xml` and re-verify in CI.

---

## Known Limitations

- No authentication, user accounts, virtual wallets, order matching algorithms, trades, or WebSocket feeds are implemented yet.
- Protected endpoints reject anonymous calls with `401 Unauthorized` until Phase 02 introduces identity/authentication.
- TradeCore is a portfolio/learning engineering project and is not production-hardened or licensed for real-money trading.
