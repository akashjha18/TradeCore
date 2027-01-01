package com.tradecore.engine;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class EngineModuleInfoTest {

    @Test
    void foundationReturnsImmutablePhaseOneMetadata() {
        EngineModuleInfo info = EngineModuleInfo.foundation();

        assertEquals("tradecore-matching-engine", info.moduleName());
        assertEquals("0.1.0-SNAPSHOT", info.version());
        assertEquals("SINGLE_WRITER_PER_INSTRUMENT", info.executionModel());
        assertEquals("INTEGER_TICKS_AND_LOTS", info.precisionPolicy());
        assertEquals(EngineStatus.FOUNDATION_ONLY, info.status());
    }

    @Test
    void rejectsNullOrBlankMetadata() {
        assertThrows(IllegalArgumentException.class, () -> new EngineModuleInfo(
                " ", "0.1.0", "SINGLE_WRITER_PER_INSTRUMENT", "INTEGER_TICKS_AND_LOTS", EngineStatus.FOUNDATION_ONLY
        ));
        assertThrows(NullPointerException.class, () -> new EngineModuleInfo(
                "tradecore-matching-engine", "0.1.0", "SINGLE_WRITER_PER_INSTRUMENT", "INTEGER_TICKS_AND_LOTS", null
        ));
    }

    @Test
    void matchingEngineClasspathExcludesSpringFramework() {
        assertThrows(ClassNotFoundException.class,
                () -> Class.forName("org.springframework.context.ApplicationContext"));
    }
}
