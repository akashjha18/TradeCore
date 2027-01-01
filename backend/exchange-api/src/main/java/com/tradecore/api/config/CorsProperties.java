package com.tradecore.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Explicit CORS allowlist configuration bound from {@code tradecore.cors.*}.
 */
@ConfigurationProperties(prefix = "tradecore.cors")
public record CorsProperties(List<String> allowedOrigins) {

    public CorsProperties {
        allowedOrigins = (allowedOrigins == null || allowedOrigins.isEmpty())
                ? List.of("http://localhost:3000")
                : List.copyOf(allowedOrigins);
    }
}
