package com.tradecore.api.system;

import com.tradecore.api.config.CorsProperties;
import com.tradecore.api.config.SecurityConfig;
import com.tradecore.api.filter.CorrelationIdFilter;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import org.hamcrest.Matchers;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = SystemController.class)
@Import(SecurityConfig.class)
@EnableConfigurationProperties({SystemProperties.class, CorsProperties.class})
@ActiveProfiles("test")
class SystemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatabaseHealthChecker databaseHealthChecker;

    @Test
    void statusEndpointReturnsUpWhenDatabaseIsUp() throws Exception {
        when(databaseHealthChecker.checkStatus()).thenReturn("UP");

        mockMvc.perform(get("/api/v1/system/status"))
                .andExpect(status().isOk())
                .andExpect(header().exists(CorrelationIdFilter.CORRELATION_ID_HEADER))
                .andExpect(jsonPath("$.service").value("TradeCore"))
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.environment").value("test"))
                .andExpect(jsonPath("$.databaseStatus").value("UP"))
                .andExpect(jsonPath("$.matchingEngineStatus").value("FOUNDATION_ONLY"))
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.url").doesNotExist())
                .andExpect(jsonPath("$.username").doesNotExist())
                .andExpect(jsonPath("$.stackTrace").doesNotExist());
    }

    @Test
    void statusEndpointReturnsDegradedWhenDatabaseIsDown() throws Exception {
        when(databaseHealthChecker.checkStatus()).thenReturn("DOWN");

        mockMvc.perform(get("/api/v1/system/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DEGRADED"))
                .andExpect(jsonPath("$.databaseStatus").value("DOWN"));
    }

    @Test
    void versionEndpointExposesPureMatchingEngineMetadata() throws Exception {
        mockMvc.perform(get("/api/v1/system/version"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("TradeCore"))
                .andExpect(jsonPath("$.tagline").value("Where Precision Meets Performance."))
                .andExpect(jsonPath("$.matchingEngineModule").value("tradecore-matching-engine"))
                .andExpect(jsonPath("$.executionModel").value("SINGLE_WRITER_PER_INSTRUMENT"))
                .andExpect(jsonPath("$.precisionPolicy").value("INTEGER_TICKS_AND_LOTS"));
    }

    @Test
    void echoesValidIncomingCorrelationId() throws Exception {
        when(databaseHealthChecker.checkStatus()).thenReturn("UP");

        mockMvc.perform(get("/api/v1/system/status")
                        .header(CorrelationIdFilter.CORRELATION_ID_HEADER, "req-abc_123"))
                .andExpect(status().isOk())
                .andExpect(header().string(CorrelationIdFilter.CORRELATION_ID_HEADER, "req-abc_123"));
    }

    @Test
    void rejectsUnauthenticatedAccessToNonPublicRoutesByDefault() throws Exception {
        mockMvc.perform(get("/api/v1/orders"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Content-Type", Matchers.startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE)))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.title").value("Unauthorized"));
    }

    @Test
    void corsAllowsConfiguredFrontendOriginOnly() throws Exception {
        mockMvc.perform(options("/api/v1/system/status")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));

        mockMvc.perform(options("/api/v1/system/status")
                        .header("Origin", "https://evil.example.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }
}
