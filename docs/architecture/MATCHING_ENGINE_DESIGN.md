# TradeCore — Matching Engine Design

> **Status:** Design Specification (Phase 01). No matching algorithms are implemented yet. Only the isolated Maven module boundary (`backend/matching-engine`) exists in Phase 01.

## 1. Design Principles

1. **Framework Independence:** Pure Java 21 with zero dependencies on Spring, JPA, HTTP, PostgreSQL, Redis, or Kafka.
2. **Determinism:** Given an identical sequence of persisted input commands (with assigned sequence numbers), the engine must produce the exact same order book state, trade executions, and outbound events.
3. **Price-Time Priority (FIFO):**
   - Bids are ordered by **highest price first**, then **earliest sequence number**.
   - Asks are ordered by **lowest price first**, then **earliest sequence number**.
4. **Exact Arithmetic:** No `float` or `double` anywhere. Prices are represented as integer ticks (`long priceTicks`); quantities are represented as integer lots/shares (`long quantity`). Boundary conversion to/from `BigDecimal` occurs strictly outside the matching core using instrument-configured `tickSize` and `lotSize`.
5. **Single-Writer per Instrument:** Each instrument owns one logical single-threaded execution lane. Independent instruments execute in parallel across dedicated workers, eliminating lock contention and race conditions on a single order book.

## 2. Planned Engine Architecture

```mermaid
flowchart TB
  IN["Incoming Validated Commands (PlaceOrder, CancelOrder)"]
  DISP["Partitioned Command Dispatcher (hash by instrumentId)"]

  subgraph LaneA["Single-Writer Lane: Instrument A"]
    QA["Bounded Command Queue (FIFO)"]
    EGA["Matching Loop"]
    OBA["OrderBook (Bids TreeMap / Asks TreeMap / FIFO Deques)"]
    SEQA["Monotonic Sequence Generator"]
  end

  subgraph LaneB["Single-Writer Lane: Instrument B"]
    QB["Bounded Command Queue (FIFO)"]
    EGB["Matching Loop"]
    OBB["OrderBook"]
    SEQB["Monotonic Sequence Generator"]
  end

  OUT["Ordered Engine Events (Accepted, TradeExecuted, Canceled, Rejected)"]
  DOWN["exchange-api Adapter (Persistence, Settlement, Market Data)"]

  IN --> DISP
  DISP -- "instrumentId = A" --> QA
  DISP -- "instrumentId = B" --> QB
  QA --> EGA
  EGA <--> OBA
  EGA --> SEQA
  QB --> EGB
  EGB <--> OBB
  EGB --> SEQB
  EGA --> OUT
  EGB --> OUT
  OUT --> DOWN
```

## 3. Data Structures (Planned for Phase 04)

| Component | Planned Structure | Complexity & Rationale |
|---|---|---|
| Price levels (Bids) | `TreeMap<Long, PriceLevel>` (reverse comparator) | $O(\log P)$ insert/delete of price levels; $O(1)$ best-bid cache or `firstEntry()` |
| Price levels (Asks) | `TreeMap<Long, PriceLevel>` (natural comparator) | $O(\log P)$ insert/delete; natural ascending order |
| Orders within a price level | Doubly-linked intrusive list / `ArrayDeque` | $O(1)$ enqueue (tail), $O(1)$ match/dequeue (head), $O(1)$ cancel with node reference |
| Direct order lookup | `HashMap<OrderId, OrderEntry>` | $O(1)$ lookup for cancellations and modifications |
| Resting order ID & trade ID | Monotonic `long` sequence per instrument / UUIDv7 external ID | Deterministic ordering and globally unique external correlation |

*(Benchmarking with JMH in a future phase will inform whether primitive/off-heap structures replace JDK collections once correctness is proven.)*

## 4. Matching Rules

- **Order Types:** `LIMIT` and `MARKET` for `BUY` and `SELL`.
- **Self-Trade Prevention (STP):** Future enhancement — prevent orders belonging to the same user from matching against each other (policy: cancel resting or cancel incoming, explicitly configured).
- **Partial & Multi-Fill Execution:** An incoming order sweeps resting levels until its remaining quantity reaches zero or no crossing price level remains.
- **Resting Policy:** Unfilled remainder of a `LIMIT` order rests on the book at its limit price. Unfilled remainder of a `MARKET` order is immediately canceled (`IOC`-style semantics) rather than resting without a price bound.
- **Validation Policy:** Before entering the book, price ticks must be positive for `LIMIT` orders, quantities must be positive multiples of `lotSize`, and arithmetic checks (`Math.multiplyExact`, `Math.addExact`) guard against `long` overflow.

## 5. Concurrency & Safety Model

- **Zero Shared Mutable Book State:** External HTTP threads never mutate an `OrderBook` directly. They enqueue immutable command records into the target instrument's mailbox/queue.
- **Backpressure:** Bounded command queues reject or defer submissions when saturated (`503 Service Unavailable`) instead of allowing unbounded heap growth.
- **Order Book Reconstruction & Replay:** By persisting every accepted command and event with a strictly monotonic `(instrument_id, sequence_number)`, a crashed process can reload the latest snapshot and deterministically replay subsequent commands to reach the exact prior state.
- **Duplicate Execution Guard:** Every trade carries a unique `(instrument_id, match_sequence)` key enforced by a database unique constraint.

## 6. Out of Scope for Phase 01

- Matching algorithms, price-level queues, order book snapshots
- Command dispatchers, disruptors, or dedicated worker thread pools
- Stop/stop-limit/iceberg/post-only order types
- Performance benchmarks (JMH)
