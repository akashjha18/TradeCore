# TradeCore — Security Model

> **Status:** Baseline Implemented (Phase 01). Full identity, authentication, authorization, and audit logging are planned for Phase 02+.

## 1. Phase 01 Implemented Security Controls

| Control | Implementation |
|---|---|
| Default-deny authorization | Spring Security `SecurityFilterChain` permits only `/api/v1/system/status`, `/api/v1/system/version`, `/actuator/health`, and OpenAPI docs (dev profile). All other endpoints require authentication by default. |
| Stateless API posture | `SessionCreationPolicy.STATELESS`, CSRF disabled strictly for stateless token/API architecture (to be revisited if cookie auth is introduced). |
| Explicit CORS allowlist | Configured via `tradecore.cors.allowed-origins` (`TRADECORE_CORS_ALLOWED_ORIGINS`). No wildcard `*` with credentials. |
| Restricted Actuator exposure | Only `health` (with details hidden from anonymous callers) and `info` are exposed in base config. Sensitive endpoints (`env`, `beans`, `heapdump`, `mappings`, `configprops`) are never exposed publicly. |
| Safe error responses | Global `ProblemDetail` (RFC 9457) exception handler never leaks stack traces, SQL errors, or internal class names to clients. |
| Request traceability | `CorrelationIdFilter` validates or generates an `X-Correlation-Id` header (sanitized to safe characters and bounded length to prevent log injection) and attaches it to SLF4J MDC and response headers. |
| Hardening headers | Standard Spring Security response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, etc.). |
| No committed secrets | Environment variables drive all credentials; `.gitignore` blocks `.env`, keys, and certificates; Docker Compose binds ports strictly to `127.0.0.1`. |

## 2. Planned Security Architecture (Phase 02+)

- **Authentication:** Short-lived signed access tokens (or server-side opaque sessions) with secure password hashing using Argon2id or bcrypt (work factor tuned per environment). No hardcoded production credentials.
- **Authorization (RBAC):** Distinct roles (`TRADER`, `ADMIN`, `AUDITOR`, `SYSTEM`). Endpoint and method-level authorization checking resource ownership (`order.userId == currentUser.id`).
- **Financial Integrity Defenses:**
  - Server-side authoritative pricing and balance verification (never trust client-supplied prices, fees, or totals).
  - Idempotency keys on mutating trading endpoints to mitigate replay and double-submit races.
  - Database-level `CHECK` constraints preventing negative wallet balances or reserved quantities exceeding totals.
- **Rate Limiting & Abuse Protection:** Per-IP and per-account rate limits (planned via Redis token bucket in Phase 07) on auth and order submission endpoints.
- **Audit Logging:** Append-only `audit_logs` table recording logins, role changes, administrative halts, instrument changes, and manual adjustments with actor, correlation ID, timestamp, and immutable payload hash.
- **Transport Security:** TLS termination at load balancer / reverse proxy in deployed environments (AWS ALB / ECS / EKS ready).

## 3. Known Phase 01 Security Limitations

- No user accounts or token issuers exist yet, so protected routes currently reject unauthenticated requests with `401 Unauthorized`.
- OpenAPI / Swagger UI is enabled in the `dev` profile for developer inspection and must be disabled or access-restricted in `prod`.
