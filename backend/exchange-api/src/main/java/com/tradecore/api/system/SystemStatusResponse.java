package com.tradecore.api.system;

import java.time.Instant;

/**
 * Safe public status payload exposed by {@code GET /api/v1/system/status}.
 *
 * <p>Intentionally omits credentials, hostnames, JDBC URLs, and infrastructure internals.
 */
public record SystemStatusResponse(
        String service,
        String status,
        String environment,
        String databaseStatus,
        String matchingEngineStatus,
        Instant timestamp
) {
}
