package com.tradecore.engine;

import java.util.Objects;

/**
 * Immutable metadata describing the framework-independent TradeCore matching engine module.
 *
 * <p>Design invariant: this module must remain pure Java with zero dependencies on
 * Spring, Jakarta Persistence, HTTP, PostgreSQL, Redis, or Kafka.
 */
public record EngineModuleInfo(
        String moduleName,
        String version,
        String executionModel,
        String precisionPolicy,
        EngineStatus status
) {
    public static final String DEFAULT_MODULE_NAME = "tradecore-matching-engine";
    public static final String DEFAULT_VERSION = "0.1.0-SNAPSHOT";
    public static final String DEFAULT_EXECUTION_MODEL = "SINGLE_WRITER_PER_INSTRUMENT";
    public static final String DEFAULT_PRECISION_POLICY = "INTEGER_TICKS_AND_LOTS";

    public EngineModuleInfo {
        Objects.requireNonNull(moduleName, "moduleName must not be null");
        Objects.requireNonNull(version, "version must not be null");
        Objects.requireNonNull(executionModel, "executionModel must not be null");
        Objects.requireNonNull(precisionPolicy, "precisionPolicy must not be null");
        Objects.requireNonNull(status, "status must not be null");
        if (moduleName.isBlank()) {
            throw new IllegalArgumentException("moduleName must not be blank");
        }
        if (version.isBlank()) {
            throw new IllegalArgumentException("version must not be blank");
        }
    }

    public static EngineModuleInfo foundation() {
        return new EngineModuleInfo(
                DEFAULT_MODULE_NAME,
                DEFAULT_VERSION,
                DEFAULT_EXECUTION_MODEL,
                DEFAULT_PRECISION_POLICY,
                EngineStatus.FOUNDATION_ONLY
        );
    }
}
