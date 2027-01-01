# ADR-004: Event Delivery, Authoritative State & Consistency Model

- **Status:** Accepted
- **Date:** 2027-01-01
- **Phase:** 01

## Context

Future phases will introduce Redis and Apache Kafka alongside PostgreSQL. Distributed systems commonly suffer from dual-write inconsistencies ("database committed, broker publish failed") and duplicate message deliveries during retries or rebalances.

## Decision

1. **PostgreSQL is the sole authoritative source** for wallet balances, ledger entries, orders, trades, reservations, positions, and audit logs.
2. **Redis is strictly ephemeral** (caching, pub/sub fan-out, rate limiting) and must never be treated as the source of truth for financial balances or executions.
3. **Never assume end-to-end exactly-once Kafka delivery.** Assume **at-least-once** delivery and design all consumers to be **idempotent** using unique event/message IDs and database uniqueness constraints.
4. **Transactional Outbox Pattern:** Domain state mutations and corresponding `outbox_events` rows will be committed in the same PostgreSQL transaction. A relay process will publish pending outbox rows asynchronously with bounded retries and dead-letter handling.

## Consequences

### Positive
- Eliminates dual-write loss between PostgreSQL and Kafka.
- Safe crash recovery and consumer retries without duplicate ledger postings or duplicate trades.
- Complete outage of Redis degrades latency/caching but does not corrupt financial state.

### Negative / Trade-Offs
- Slight asynchronous propagation lag between DB commit and downstream event consumers.
- Additional operational surface for outbox polling/relay, cleanup, and dead-letter monitoring.
