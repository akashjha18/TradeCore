package com.tradecore.api.system;

/**
 * Public version payload exposed by {@code GET /api/v1/system/version}.
 */
public record SystemVersionResponse(
        String name,
        String tagline,
        String version,
        String matchingEngineModule,
        String matchingEngineVersion,
        String executionModel,
        String precisionPolicy
) {
}
