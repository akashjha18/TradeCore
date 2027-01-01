#!/usr/bin/env bash
# Validates basic local prerequisite tool versions for TradeCore Phase 01.
set -euo pipefail

echo "=== TradeCore Environment Check ==="
command -v java >/dev/null 2>&1 && java -version 2>&1 | head -n 1 || echo "MISSING: java (requires JDK 21 LTS)"
command -v node >/dev/null 2>&1 && echo "node $(node -v)" || echo "MISSING: node (requires Node.js 20+)"
command -v npm >/dev/null 2>&1 && echo "npm $(npm -v)" || echo "MISSING: npm"
command -v git >/dev/null 2>&1 && git --version || echo "MISSING: git"
command -v docker >/dev/null 2>&1 && docker --version || echo "MISSING: docker (optional if PostgreSQL is installed locally)"
