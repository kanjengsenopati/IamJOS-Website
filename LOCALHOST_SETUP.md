# 🚀 LOCALHOST SETUP GUIDE - WordPress-Like CMS

## STATUS SAAT INI
✅ **Frontend**: Berhasil berjalan di http://localhost:5173/
❌ **Backend**: Perlu setup manual dengan Laragon

## LANGKAH-LANGKAH SETUP BACKEND

### 1. Buka Laragon dan Start Services
1. Buka **Laragon** dari `F:\Antigravity\Projects\laragon\`
2. Klik **Start All** untuk memulai Apache, MySQL/PostgreSQL, dan PHP

### 2. Buka Terminal di Laragon
1. Di Laragon, klik **Terminal** atau **Quick app** → **Terminal**
2. Ini akan membuka terminal dengan PHP sudah tersedia di PATH

### 3. Navigasi ke Project Backend
```bash
cd "F:\Antigravity\Projects\website-iamjos\backend"
```

### 4. Install Dependencies (jika belum)
```bash
composer install
```

### 5. Setup Database
Pastikan PostgreSQL berjalan di Laragon, lalu:
```bash
php artisan migrate:fresh --seed
```

### 6. Generate Application Key (jika belum)
```bash
php artisan key:generate
```

### 7. Generate JWT Secret (jika belum)
```bash
php artisan jwt:secret
```

### 8. Jalankan Laravel Server
```bash
php artisan serve
```

Backend akan berjalan di: **http://localhost:8000**

## AKSES APLIKASI

### Frontend (React)
- **URL**: http://localhost:5173/
- **Status**: ✅ Sudah berjalan

### Backend API (Laravel) 
- **URL**: http://localhost:8000/api
- **Status**: ⏳ Perlu dijalankan manual

### Admin Panel
- **URL**: http://localhost:5173/admin/login
- **Default User**: 
  - Email: `admin@cms.local`
  - Password: `password`

### Public Website
- **URL**: http://localhost:5173/
- **Features**: Homepage, Pages, Posts (Blog/News/Events)

## TROUBLESHOOTING

### Jika Database Error
1. Pastikan PostgreSQL berjalan di Laragon
2. Cek database name di `.env`: `DB_DATABASE=cms_db`
3. Buat database baru jika perlu: 
   ```sql
   CREATE DATABASE cms_db;
   ```

### Jika CORS Error
Frontend sudah dikonfigurasi untuk `http://localhost:8000/api`

### Jika JWT Error
Jalankan: `php artisan jwt:secret` untuk generate JWT key baru

## FITUR YANG BISA DITEST

### Admin Panel (Perlu Login)
1. **Dashboard** - Statistics dan overview
2. **User Management** - CRUD users dan role assignment  
3. **Pages** - CRUD pages dengan rich text editor + page builder
4. **Posts** - CRUD blog/news/events dengan categories/tags
5. **Media Library** - Upload gambar/file dengan thumbnail generation
6. **Menus** - Drag-drop menu management dengan hierarchical structure
7. **Homepage** - Configure hero section + feature blocks + page builder

### Public Website (Tanpa Login)
1. **Homepage** - Hero section + feature blocks atau page builder layout
2. **Pages** - Content pages dengan rich text atau page builder blocks
3. **Blog** - `/blog` - Listing blog posts dengan pagination
4. **News** - `/news` - News posts listing  
5. **Events** - `/events` - Events listing dengan tanggal
6. **Individual Posts** - `/blog/slug`, `/news/slug`, `/events/slug`

## NEXT STEPS
1. Jalankan backend sesuai instruksi di atas
2. Buka http://localhost:5173/admin/login 
3. Login dengan `admin@cms.local` / `password`
4. Explore semua fitur admin panel
5. Buat content dan lihat di public website

Enjoy your WordPress-like CMS! 🎉