# PowerShell Script to Setup PostgreSQL Database for Kanban App
# Run this with: powershell -ExecutionPolicy Bypass -File setup_database.ps1

Write-Host "=== PostgreSQL Setup Script ===" -ForegroundColor Green
Write-Host ""

# Check if psql is available
$psqlCheck = psql --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Found PostgreSQL: $psqlCheck" -ForegroundColor Green
} else {
    Write-Host "✗ psql not found. Please install PostgreSQL and add it to PATH" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "This script will create:" -ForegroundColor Yellow
Write-Host "  - Database: kanban_db"
Write-Host "  - User: kanban_user"
Write-Host "  - Password: kanban_secure_password_2024"
Write-Host ""

$response = Read-Host "Continue? (yes/no)"
if ($response -ne "yes") {
    Write-Host "Cancelled" -ForegroundColor Red
    exit 0
}

Write-Host ""
Write-Host "Connecting to PostgreSQL..." -ForegroundColor Cyan

# Create temp SQL file
$tempFile = [System.IO.Path]::GetTempFileName()
$tempFile = $tempFile -replace '.tmp$', '.sql'

# SQL commands
$sql = "DROP DATABASE IF EXISTS kanban_db;`n"
$sql += "DROP ROLE IF EXISTS kanban_user;`n"
$sql += "CREATE DATABASE kanban_db;`n"
$sql += "CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';`n"
$sql += "ALTER ROLE kanban_user SET client_encoding TO 'utf8';`n"
$sql += "ALTER ROLE kanban_user SET default_transaction_isolation TO 'read committed';`n"
$sql += "ALTER ROLE kanban_user SET default_transaction_deferrable TO on;`n"
$sql += "ALTER ROLE kanban_user SET default_transaction_read_only TO off;`n"
$sql += "GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;`n"

# Write to file
[System.IO.File]::WriteAllText($tempFile, $sql, [System.Text.Encoding]::UTF8)

Write-Host "Creating database and user..." -ForegroundColor Cyan

# Execute SQL script
& psql -U postgres -f $tempFile

# Check result
$exitCode = $LASTEXITCODE

# Clean up
Remove-Item -Path $tempFile -Force -ErrorAction SilentlyContinue

if ($exitCode -eq 0) {
    Write-Host ""
    Write-Host "✓ Setup completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Run: npx prisma migrate dev --name init" -ForegroundColor Cyan
    Write-Host "2. Run: npm run dev" -ForegroundColor Cyan
    Write-Host "3. Access: http://localhost:3000" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "✗ Setup failed with exit code $exitCode" -ForegroundColor Red
    Write-Host "Make sure PostgreSQL is running and you have admin access" -ForegroundColor Red
}

Write-Host ""
