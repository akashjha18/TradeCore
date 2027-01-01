package com.tradecore.api.system;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Public system metadata bound from {@code tradecore.system.*}.
 */
@ConfigurationProperties(prefix = "tradecore.system")
public record SystemProperties(
        String name,
        String tagline,
        String version,
        String environment
) {
    public SystemProperties {
        name = (name == null || name.isBlank()) ? "TradeCore" : name;
        tagline = (tagline == null || tagline.isBlank()) ? "Where Precision Meets Performance." : tagline;
        version = (version == null || version.isBlank()) ? "0.1.0-SNAPSHOT" : version;
        environment = (environment == null || environment.isBlank()) ? "unknown" : environment;
    }
}
