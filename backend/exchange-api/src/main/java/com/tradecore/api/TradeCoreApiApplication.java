package com.tradecore.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Entry point for the TradeCore modular monolith backend API.
 */
@SpringBootApplication
@ConfigurationPropertiesScan("com.tradecore.api")
public class TradeCoreApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(TradeCoreApiApplication.class, args);
    }
}
