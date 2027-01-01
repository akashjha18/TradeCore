# ADR-001: Modular Monolith Architecture with Isolated Matching Engine

- **Status:** Accepted
- **Date:** 2027-01-01
- **Phase:** 01

## Context

TradeCore aims to evolve into a high-integrity simulated electronic exchange with many bounded contexts (identity, ledger, risk, matching, settlement, market data, notifications, audit). Launching directly with distributed microservices would introduce network failure modes, distributed transaction complexity, and significant operational overhead before core domain invariants are proven.

## Decision

1. Build TradeCore as a **modular monolith** inside `backend/exchange-api` using clear package boundaries and explicit module contracts.
2. Isolate the matching engine as a separate Maven module (`backend/matching-engine`) with **zero framework dependencies** (no Spring, JPA, HTTP, PostgreSQL, Redis, or Kafka).
3. Enforce a one-way compile dependency: `exchange-api` → `matching-engine`.

## Consequences

### Positive
- Atomic ACID transactions across order acceptance, reservations, ledger posting, and outbox writes within a single PostgreSQL database.
- Fast local development, simple debugging, and lower deployment complexity.
- Matching logic can be unit-tested in milliseconds without booting a Spring context or database.
- Clear boundaries allow extracting `matching-engine`, `market-data`, or `settlement` into standalone services later without rewriting core algorithms.

### Negative / Trade-Offs
- Requires disciplined code reviews (and future ArchUnit tests) to prevent boundary leaks across packages.
- Scaling a single module independently requires extraction in a future phase.
