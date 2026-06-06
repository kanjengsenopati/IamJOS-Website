@echo off
echo ========================================
echo   WordPress-Like CMS - Backend Setup
echo ========================================
echo.

echo 1. Adding Laragon PHP to PATH...
set PATH=F:\Antigravity\Projects\laragon\bin\php\php-8.2.12-nts-Win32-vs16-x64;%PATH%
set PATH=F:\Antigravity\Projects\laragon\bin\composer;%PATH%

echo 2. Navigating to backend directory...
cd /d "F:\Antigravity\Projects\website-iamjos\backend"

echo 3. Checking PHP version...
php --version
if errorlevel 1 (
    echo ERROR: PHP not found! Please make sure Laragon is installed and running.
    echo Expected path: F:\Antigravity\Projects\laragon\bin\php\
    echo.
    echo Please:
    echo 1. Open Laragon from F:\Antigravity\Projects\laragon\
    echo 2. Click "Start All" 
    echo 3. Use Laragon Terminal instead
    pause
    exit /b 1
)

echo 4. Installing Composer dependencies...
composer install --no-dev

echo 5. Generating application key...
php artisan key:generate

echo 6. Running database migrations...
php artisan migrate:fresh --seed

echo 7. Starting Laravel development server...
echo.
echo Backend akan berjalan di: http://localhost:8000
echo API akan tersedia di: http://localhost:8000/api
echo.
php artisan serve

pause