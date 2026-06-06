@echo off
echo ===================================
echo    CMS Database Setup
echo ===================================
echo.

echo 1. Testing database connection...
php artisan config:clear
php artisan cache:clear

echo.
echo 2. Running migrations...
php artisan migrate --force

echo.
echo 3. Running seeders...
php artisan db:seed --force

echo.
echo 4. Creating storage link...
php artisan storage:link

echo.
echo ===================================
echo Database setup completed!
echo ===================================
echo.
echo You can now access:
echo - Frontend: http://localhost:5173
echo - Backend API: http://localhost:8000
echo.
pause