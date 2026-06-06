# Setup Docker untuk WordPress-like CMS

## 1. Install Docker Desktop
- Download dari: https://www.docker.com/products/docker-desktop/

## 2. Install Laravel Sail
```bash
cd backend
composer require laravel/sail --dev
php artisan sail:install
```

## 3. Start dengan Sail
```bash
./vendor/bin/sail up -d
```

## 4. Setup Database
```bash
./vendor/bin/sail artisan migrate --seed
```

## 5. Update Frontend .env
```
VITE_API_URL=http://localhost/api
```

## 6. Akses Aplikasi
- Frontend: http://localhost:5173  
- Backend: http://localhost
- API: http://localhost/api

## Login Info:
- Email: admin@cms.local
- Password: password