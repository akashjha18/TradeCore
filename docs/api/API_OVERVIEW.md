# TradeCore — API Overview (Phase 01)

When running locally with `exchange-api` on port `8080`, interactive OpenAPI documentation is available in the `dev` profile:

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`

## Implemented Public Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/system/status` | Public | Returns application health summary (`UP` / `DEGRADED`), UTC timestamp, active environment label, and database connectivity status (`UP` / `DOWN` / `UNAVAILABLE`). Never exposes credentials, stack traces, or host internals. |
| `GET` | `/api/v1/system/version` | Public | Returns application name, tagline, version, and matching-engine module version metadata. |
| `GET` | `/actuator/health` | Public | Spring Boot Actuator health endpoint with details hidden for anonymous callers. |

All other endpoints require authentication by default (`401 Unauthorized`).

## Headers & Error Format

- **Correlation ID:** Clients may send `X-Correlation-Id` (alphanumeric, `_`, `-`, max 64 chars). The server echoes it back on every response or generates a UUID if absent/invalid.
- **Errors:** All error responses follow **RFC 9457 Problem Details** (`application/problem+json`) with `correlationId` and `timestamp` properties.

## Planned Endpoint Groups (Not Implemented in Phase 01)

- `/api/v1/auth/**` — Identity & authentication (Phase 02)
- `/api/v1/wallets/**` & `/api/v1/ledger/**` — Virtual wallets & ledger queries (Phase 03)
- `/api/v1/instruments/**` & `/api/v1/markets/**` — Instruments & market data (Phase 03 / 06)
- `/api/v1/orders/**` & `/api/v1/trades/**` — Order lifecycle & trade executions (Phase 05)
- `/api/v1/portfolio/**` — Positions & performance summary (Phase 05)
- `/ws/v1/stream` — Real-time market & account WebSocket feed (Phase 06)
