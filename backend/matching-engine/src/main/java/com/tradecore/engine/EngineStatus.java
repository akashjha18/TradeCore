package com.tradecore.engine;

/**
 * Operational readiness state of the matching engine module.
 *
 * <p>In Phase 01 the module establishes a strict framework-independent boundary;
 * order matching algorithms will be introduced in Phase 04.
 */
public enum EngineStatus {
    FOUNDATION_ONLY,
    READY,
    HALTED
}
