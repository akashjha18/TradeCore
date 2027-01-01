-- ============================================================================
-- TradeCore — Local PostgreSQL 18 Least-Privilege Database & Role Setup
-- ============================================================================
-- Run interactively as a PostgreSQL administrator (e.g., `postgres`) using
-- psql or pgAdmin. Replace the placeholder password BEFORE executing — never
-- commit real passwords or pass them on shared command lines.
--
-- Example (Windows PowerShell):
--   & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -p 5432
--
-- Then execute the statements below step-by-step:
-- ============================================================================

-- 1. Create a restricted application role (no superuser, no createdb, no createrole)
CREATE ROLE tradecore_user WITH
    LOGIN
    PASSWORD 'REPLACE_WITH_LOCAL_STRONG_PASSWORD'
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    INHERIT;

-- 2. Create the dedicated TradeCore development database owned by tradecore_user
CREATE DATABASE tradecore
    OWNER tradecore_user
    ENCODING 'UTF8'
    TEMPLATE template0;

-- 3. Restrict default public access on the new database
REVOKE ALL ON DATABASE tradecore FROM PUBLIC;
GRANT CONNECT ON DATABASE tradecore TO tradecore_user;

-- 4. Connect to `tradecore` (`\c tradecore`) and restrict/grant schema privileges:
--    \c tradecore
--    REVOKE ALL ON SCHEMA public FROM PUBLIC;
--    GRANT USAGE, CREATE ON SCHEMA public TO tradecore_user;
