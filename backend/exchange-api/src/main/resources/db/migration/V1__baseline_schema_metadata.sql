-- TradeCore Phase 01 Baseline Migration
-- Intentionally minimal: domain tables (users, wallets, ledger, orders, trades, etc.)
-- will be introduced incrementally starting in Phase 02.

CREATE TABLE IF NOT EXISTS system_schema_info (
    id              SMALLINT PRIMARY KEY CHECK (id = 1),
    schema_phase    VARCHAR(32) NOT NULL,
    description     TEXT NOT NULL,
    initialized_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO system_schema_info (id, schema_phase, description)
VALUES (1, 'PHASE_01_FOUNDATION', 'TradeCore modular monolith Flyway baseline initialized.')
ON CONFLICT (id) DO NOTHING;
