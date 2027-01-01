package com.tradecore.api.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI 3 specification metadata for TradeCore.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI tradeCoreOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("TradeCore Exchange API")
                        .description("Simulated electronic stock exchange backend API. All trading uses virtual currency and simulated securities.")
                        .version("0.1.0-SNAPSHOT")
                        .contact(new Contact().name("TradeCore Engineering")));
    }
}
