# TradeCore Docker Infrastructure

This directory houses container configuration and local infrastructure notes for TradeCore.

## Active Services (Phase 01)

- **PostgreSQL 17.4 (`postgres:17.4-alpine`)** — Mandatory relational store for `exchange-api` and Flyway migrations. Bound to `127.0.0.1:5432` only.

## Deferred Services (Optional Compose Profiles)

- **Redis 7.4.2 (`--profile redis`)** — Planned for read caching, rate limiting, and ephemeral market data distribution. Never authoritative for balances, ledger entries, or trades.
- **Apache Kafka 3.9.0 KRaft (`--profile kafka`)** — Planned for asynchronous event streaming paired with a Transactional Outbox. `auto.create.topics.enable` is intentionally `false` to enforce explicit topic governance.

## Startup Commands

### Windows PowerShell

```powershell
# Start PostgreSQL only (Phase 01 default)
docker compose up -d

# Check status and health
docker compose ps

# Start optional future services
docker compose --profile redis up -d
docker compose --profile kafka up -d

# Stop containers (preserves named volumes)
docker compose down
```

### Linux / macOS

```bash
# Start PostgreSQL only (Phase 01 default)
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
