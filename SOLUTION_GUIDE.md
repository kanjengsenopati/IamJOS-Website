# WordPress-Like CMS - Setup Solution Guide

## Current Issue
The PHP built-in web server has trouble loading PostgreSQL extensions properly, even when they are configured correctly in php.ini.

## Quick Solution Options

### Option 1: Install XAMPP (Recommended)
1. Download XAMPP from: https://www.apachefriends.org/download.html
2. Install with Apache + PHP + MySQL/MariaDB
3. Enable PostgreSQL extension in XAMPP's php.ini
4. Copy project to `C:\xampp\htdocs\website-iamjos-backend`
5. Update .env file with XAMPP paths
6. Start Apache via XAMPP Control Panel

### Option 2: Use Laravel Sail (Docker)
1. Install Docker Desktop for Windows
2. Run: `composer require laravel/sail --dev`
3. Run: `php artisan sail:install --with=pgsql`
4. Run: `./vendor/bin/sail up -d`

### Option 3: Use Laravel Valet (Windows)
1. Install Laravel Valet for Windows
2. Configure PostgreSQL extension
3. Run: `valet link` in project directory

## Current Status
- ✅ Database connection works via CLI commands
- ✅ All migrations completed successfully  
- ✅ Admin user seeded (admin@cms.local / password)
- ✅ Frontend running on http://localhost:5173
- ❌ Web server has PostgreSQL driver issues
- ✅ PHP extensions load correctly via CLI

## Files Modified
- `/backend/.env` - Fixed PostgreSQL password
- `/backend/php.ini` - Added full extension paths
- `/frontend/.env` - Fixed API URL to port 8000

## Next Steps
Choose one of the solution options above and follow the installation steps.