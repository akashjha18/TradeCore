# ADR-003: Deterministic Single-Writer Order Matching per Instrument

- **Status:** Accepted
- **Date:** 2027-01-01
- **Phase:** 01

## Context

Concurrent HTTP threads submitting orders for the same symbol could easily cause race conditions, non-deterministic price-time priority ordering, double fills, or lock-contention deadlocks if multiple threads mutate an order book simultaneously.

## Decision

1. Adopt a **single logical matching writer per instrument** execution model (actor/lane model).
2. Partition incoming validated commands deterministically by `instrumentId` into bounded per-instrument queues.
3. Process independent instruments in parallel across worker threads, while guaranteeing that all mutations for a single instrument execute strictly sequentially.
4. Assign strictly monotonic sequence numbers per instrument to every accepted command and emitted event to enable deterministic replay and order book reconstruction.

## Consequences

### Positive
- Eliminates race conditions and lock contention within an instrument's order book.
- Guarantees reproducible FIFO price-time priority and deterministic crash-recovery replay.
- Scales horizontally across CPU cores as the number of active instruments grows.

### Negative / Trade-Offs
- A single extremely hot instrument cannot exceed one core's sequential matching capacity (acceptable for TradeCore's simulated exchange scope and aligns with real exchange partitioning designs).
- Requires explicit backpressure handling when a command queue reaches capacity.
