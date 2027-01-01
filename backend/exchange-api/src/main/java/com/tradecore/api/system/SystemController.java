package com.tradecore.api.system;

import com.tradecore.engine.EngineModuleInfo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

/**
 * Public operational endpoints exposing non-sensitive TradeCore status and version metadata.
 */
@RestController
@RequestMapping("/api/v1/system")
@Tag(name = "System", description = "Public operational status and build version endpoints")
public class SystemController {

    private final SystemProperties systemProperties;
    private final DatabaseHealthChecker databaseHealthChecker;
    private final EngineModuleInfo engineModuleInfo;

    public SystemController(SystemProperties systemProperties, DatabaseHealthChecker databaseHealthChecker) {
        this.systemProperties = systemProperties;
        this.databaseHealthChecker = databaseHealthChecker;
        this.engineModuleInfo = EngineModuleInfo.foundation();
    }

    @GetMapping("/status")
    @Operation(summary = "Get service status", description = "Returns non-sensitive runtime status for the API, database, and matching engine module.")
    public SystemStatusResponse getStatus() {
        String dbStatus = databaseHealthChecker.checkStatus();
        String overallStatus = "UP".equals(dbStatus) ? "UP" : "DEGRADED";
        return new SystemStatusResponse(
                systemProperties.name(),
                overallStatus,
                systemProperties.environment(),
                dbStatus,
                engineModuleInfo.status().name(),
                Instant.now()
        );
    }

    @GetMapping("/version")
    @Operation(summary = "Get service version", description = "Returns TradeCore application version and matching-engine boundary metadata.")
    public SystemVersionResponse getVersion() {
        return new SystemVersionResponse(
                systemProperties.name(),
                systemProperties.tagline(),
                systemProperties.version(),
                engineModuleInfo.moduleName(),
                engineModuleInfo.version(),
                engineModuleInfo.executionModel(),
                engineModuleInfo.precisionPolicy()
        );
    }
}
