# Validates basic local prerequisite tool versions for TradeCore Phase 01.
$ErrorActionPreference = "Continue"

Write-Host "=== TradeCore Environment Check ===" -ForegroundColor Cyan

if (Get-Command java -ErrorAction SilentlyContinue) {
    java -version 2>&1 | Select-Object -First 1
} else {
    Write-Host "MISSING: java (requires JDK 21 LTS)" -ForegroundColor Yellow
}

if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "node $(node -v)"
} else {
    Write-Host "MISSING: node (requires Node.js 20+)" -ForegroundColor Yellow
}

if (Get-Command npm -ErrorAction SilentlyContinue) {
    Write-Host "npm $(npm -v)"
} else {
    Write-Host "MISSING: npm" -ForegroundColor Yellow
}

if (Get-Command git -ErrorAction SilentlyContinue) {
    git --version
} else {
    Write-Host "MISSING: git" -ForegroundColor Yellow
}

if (Get-Command docker -ErrorAction SilentlyContinue) {
    docker --version
} else {
    Write-Host "MISSING: docker (optional if PostgreSQL is installed locally)" -ForegroundColor Yellow
}
