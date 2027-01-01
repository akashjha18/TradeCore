package com.tradecore.api.error;

import com.tradecore.api.filter.CorrelationIdFilter;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @AfterEach
    void clearMdc() {
        MDC.clear();
    }

    @Test
    void unexpectedErrorDoesNotLeakInternalExceptionMessage() {
        MDC.put(CorrelationIdFilter.MDC_KEY, "cid-test-42");

        ProblemDetail problem = handler.handleUnexpected(new RuntimeException("SELECT * FROM secrets_table"));

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR.value(), problem.getStatus());
        assertEquals("Internal Server Error", problem.getTitle());
        assertEquals("cid-test-42", problem.getProperties().get("correlationId"));
        assertFalse(problem.getDetail().contains("secrets_table"));
    }

    @Test
    void illegalArgumentReturnsBadRequestProblemDetail() {
        ProblemDetail problem = handler.handleIllegalArgument(new IllegalArgumentException("Quantity must be positive"));

        assertEquals(HttpStatus.BAD_REQUEST.value(), problem.getStatus());
        assertEquals("Invalid Request", problem.getTitle());
        assertEquals("Quantity must be positive", problem.getDetail());
    }
}
