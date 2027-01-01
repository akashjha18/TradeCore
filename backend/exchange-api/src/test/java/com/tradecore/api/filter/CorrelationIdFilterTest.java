package com.tradecore.api.filter;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

class CorrelationIdFilterTest {

    @Test
    void keepsSafeCorrelationId() {
        assertEquals("trace_01-XYZ", CorrelationIdFilter.resolveCorrelationId("  trace_01-XYZ  "));
    }

    @Test
    void replacesUnsafeOrMissingCorrelationIdWithUuid() {
        String fromNull = CorrelationIdFilter.resolveCorrelationId(null);
        String fromInjection = CorrelationIdFilter.resolveCorrelationId("abc\r\nforged-log-line");
        String fromTooLong = CorrelationIdFilter.resolveCorrelationId("a".repeat(65));

        assertDoesNotThrow(() -> UUID.fromString(fromNull));
        assertDoesNotThrow(() -> UUID.fromString(fromInjection));
        assertDoesNotThrow(() -> UUID.fromString(fromTooLong));
        assertNotEquals("abc\r\nforged-log-line", fromInjection);
    }
}
