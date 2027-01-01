# ADR-002: Financial Precision & Numeric Representation Policy

- **Status:** Accepted
- **Date:** 2027-01-01
- **Phase:** 01

## Context

IEEE 754 floating-point types (`float`, `double`) cannot represent base-10 decimal fractions accurately (e.g., `0.1 + 0.2 != 0.3`). In an electronic exchange, rounding drift corrupts ledgers, causes failed balance checks, and creates non-deterministic order matching.

## Decision

1. **Ban `float` and `double`** for all monetary, price, fee, and quantity calculations across backend and persistence layers.
2. **API & Persistence Boundaries:** Use `java.math.BigDecimal` in Java DTOs/domain boundaries and `NUMERIC(20, 6)` in PostgreSQL (with explicit scale and `RoundingMode.HALF_EVEN` or explicit floor/ceiling policies per fee/collar rule).
3. **Matching Engine Core:** Represent prices as `long` integer **price ticks** and quantities as `long` integer **lots/units**, converted strictly at the boundary using each instrument's immutable `tickSize` and `lotSize`.
4. **Overflow Protection:** Use `Math.addExact` and `Math.multiplyExact` for all notional and aggregate quantity calculations inside the engine.

## Consequences

### Positive
- Zero floating-point representation drift.
- Faster, deterministic integer comparisons and arithmetic in order book hot paths.
- Explicit validation prevents negative prices, sub-tick prices, and non-lot quantities.

### Negative / Trade-Offs
- Requires explicit conversion helpers and careful testing around tick/lot size changes (changing an active instrument's tick size requires a coordinated market halt and migration).
- `long` bounds maximum notional ticks per order, so boundary validation must reject values exceeding safe limits before entering the engine.
