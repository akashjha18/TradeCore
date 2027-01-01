# TradeCore Docker Infrastructure

This directory houses container configuration and local infrastructure notes for TradeCore.

## Two Supported PostgreSQL Development Modes

### Mode A — Native PostgreSQL 18 (Local Workstation)
Reuse an existing PostgreSQL 18 installation listening on `localhost:5432` with the dedicated `tradecore` database and restricted `tradecore_user` role (see `scripts/setup-tradecore-db.sql`). Do **not** run Docker PostgreSQL on port `5432` at the same time.

### Mode B — Containerized PostgreSQL 17 (Reproducible / CI-Aligned)
`docker-compose.yml` provides `postgres:17.4-alpine` for reproducible development and integration testing.

To run Docker PostgreSQL **alongside** a native PostgreSQL service on `5432`, set `POSTGRES_HOST_PORT=5433`:

```powershell
# Windows PowerShell
$env:POSTGRES_HOST_PORT = "5433"
docker compose up -d
```

```bash
# Linux / macOS
POSTGRES_HOST_PORT=5433 docker compose up -d
```

Then point the backend datasource to port `5433`:
`SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/tradecore`

## Deferred Services (Optional Compose Profiles)

- **Redis 7.4.2 (`--profile redis`)** — Planned for read caching, rate limiting, and ephemeral market data distribution. Never authoritative for balances, ledger entries, or trades.
- **Apache Kafka 3.9.0 KRaft (`--profile kafka`)** — Planned for asynchronous event streaming paired with a Transactional Outbox. `auto.create.topics.enable` is intentionally `false` to enforce explicit topic governance.

## Startup & Validation Commands

```powershell
# Validate Compose syntax without starting containers
docker compose config --quiet

# Start PostgreSQL only (Phase 01/01.5 default)
docker compose up -d

# Check status and health
docker compose ps

# Start optional future services
docker compose --profile redis up -d
docker compose --profile kafka up -d

# Stop containers (preserves named volumes)
docker compose down
```

## Security Notes

- All ports are bound to `127.0.0.1` so local dev services are not exposed on LAN interfaces.
- Copy `.env.example` to `.env` and replace placeholder passwords before running locally.
- Future Dockerfiles for `exchange-api` and `frontend` will be added here when containerized builds are introduced in a later phase.
