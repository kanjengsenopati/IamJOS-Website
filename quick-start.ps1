# Quick Start Script for WordPress-like CMS Backend

Write-Host "=== WordPress-like CMS Backend Startup ===" -ForegroundColor Cyan

# Set location
Set-Location "F:\Antigravity\Projects\website-iamjos\backend"

# Look for PHP in common Laragon locations
$PhpPaths = @(
    "F:\Antigravity\Projects\laragon\bin\php\php.exe"
)

$PhpExe = $null
foreach ($path in $PhpPaths) {
    if (Test-Path $path) {
        $PhpExe = $path
        Write-Host "Found PHP at: $PhpExe" -ForegroundColor Green
        break
    }
}

if (-not $PhpExe) {
    Write-Host "PHP not found. Please use Laragon Terminal or set PHP path manually." -ForegroundColor Red
    exit 1
}

# Test PHP
Write-Host "Testing PHP..." -ForegroundColor Yellow
& $PhpExe --version

# Run migrations
Write-Host "Setting up database..." -ForegroundColor Yellow
& $PhpExe artisan migrate:fresh --seed

# Start server  
Write-Host "Starting server at http://localhost:8000" -ForegroundColor Green
& $PhpExe artisan serve