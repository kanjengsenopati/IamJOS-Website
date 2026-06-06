#!/usr/bin/env pwsh
# WordPress-like CMS Backend Startup Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   WordPress-Like CMS - Backend Setup" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set backend directory
$BackendDir = "F:\Antigravity\Projects\website-iamjos\backend"
Set-Location $BackendDir

Write-Host "🔍 Looking for PHP installation..." -ForegroundColor Yellow

# Common Laragon PHP paths to check
$PhpPaths = @(
    "F:\Antigravity\Projects\laragon\bin\php\php.exe",
    "F:\Antigravity\Projects\laragon\bin\php\php-8.3*\php.exe",
    "F:\Antigravity\Projects\laragon\bin\php\php-8.2*\php.exe", 
    "F:\Antigravity\Projects\laragon\bin\php\php-8.1*\php.exe",
    "C:\laragon\bin\php\php.exe",
    "C:\laragon\bin\php\php-8.*\php.exe"
)

$PhpExe = $null
foreach ($path in $PhpPaths) {
    $resolved = Get-ChildItem $path -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($resolved) {
        $PhpExe = $resolved.FullName
        Write-Host "✅ Found PHP at: $PhpExe" -ForegroundColor Green
        break
    }
}

if (-not $PhpExe) {
    Write-Host "❌ PHP not found in Laragon paths!" -ForegroundColor Red
    Write-Host "" 
    Write-Host "Please:" -ForegroundColor Yellow
    Write-Host "1. Make sure Laragon is installed and running" -ForegroundColor White
    Write-Host "2. Or use Laragon Terminal instead" -ForegroundColor White
    Write-Host "3. Or manually set PHP path" -ForegroundColor White
    Read-Host "Press Enter to exit"
    exit 1
}

# Test PHP
Write-Host "🧪 Testing PHP version..." -ForegroundColor Yellow
try {
    $version = & $PhpExe --version
    Write-Host "✅ PHP Version:" -ForegroundColor Green
    Write-Host $version.Split("`n")[0] -ForegroundColor White
} catch {
    Write-Host "❌ PHP test failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Check if composer is available
Write-Host "🔍 Checking Composer..." -ForegroundColor Yellow
$ComposerCmd = "composer"
try {
    $composerVersion = & $ComposerCmd --version 2>$null
    Write-Host "✅ Composer available" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Composer not in PATH, using PHP directly" -ForegroundColor Yellow
    $ComposerCmd = "$PhpExe composer.phar"
}

# Install dependencies
Write-Host "📦 Installing Composer dependencies..." -ForegroundColor Yellow
try {
    if ($ComposerCmd -eq "composer") {
        & composer install --no-dev --optimize-autoloader
    } else {
        & $PhpExe $BackendDir\composer.phar install --no-dev --optimize-autoloader
    }
    Write-Host "✅ Dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Composer install skipped (may already be installed)" -ForegroundColor Yellow
}

# Generate app key if needed
Write-Host "🔑 Checking application key..." -ForegroundColor Yellow
try {
    & $PhpExe artisan key:generate --force
    Write-Host "✅ Application key set" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Key generation skipped" -ForegroundColor Yellow
}

# Run migrations
Write-Host "🗄️  Setting up database..." -ForegroundColor Yellow
try {
    & $PhpExe artisan migrate:fresh --seed --force
    Write-Host "✅ Database setup complete" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Database setup failed - check PostgreSQL connection" -ForegroundColor Yellow
    Write-Host "You may need to:" -ForegroundColor White
    Write-Host "- Start PostgreSQL in Laragon" -ForegroundColor White  
    Write-Host "- Create database 'cms_db'" -ForegroundColor White
}

# Start server
Write-Host ""
Write-Host "🚀 Starting Laravel development server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Backend will be available at: http://localhost:8000" -ForegroundColor Green
Write-Host "API will be available at: http://localhost:8000/api" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

try {
    & $PhpExe artisan serve --host=127.0.0.1 --port=8000
} catch {
    Write-Host "❌ Failed to start server: $($_.Exception.Message)" -ForegroundColor Red
    Read-Host "Press Enter to exit"
}