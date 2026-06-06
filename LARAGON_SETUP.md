# Setup CMS dengan Laragon (RECOMMENDED)

## 🚀 Mengapa Laragon?
- **Dibuat khusus untuk Laravel development**
- **Auto-configuration** - Setup otomatis
- **Virtual hosts otomatis** - Akses via .test domain
- **Multiple PHP versions** - Switch mudah
- **Built-in PostgreSQL & MySQL support**
- **SSL otomatis untuk development**

## 📥 Langkah Installation (5 menit)

### 1. Download Laragon
- Kunjungi: https://laragon.org/download/
- Pilih **"Full"** version (recommended)
- Download dan install seperti software biasa

### 2. Start Laragon
- Buka aplikasi Laragon
- Klik tombol **"Start All"**
- Apache dan MySQL akan start otomatis

### 3. Setup Project
```bash
# 1. Di Laragon, klik tombol "Root" untuk buka folder www
# 2. Copy folder 'backend' ke: C:\laragon\www\cms-backend
# 3. Atau buat symbolic link (advanced):
#    mklink /D "C:\laragon\www\cms-backend" "F:\Antigravity\Projects\website-iamjos\backend"
```

### 4. Auto Virtual Host
Laragon akan otomatis membuat virtual host:
- **URL**: http://cms-backend.test
- **SSL**: https://cms-backend.test (otomatis)

### 5. Test Aplikasi
- Frontend: http://localhost:5173 (React - jalan terus)
- Backend: http://cms-backend.test
- Login: admin@cms.local / password

## 🎛️ Konfigurasi Database (Opsional)

Jika ingin pakai PostgreSQL di Laragon:
1. Klik "Menu" > "PostgreSQL" > "Install"
2. Update .env: `DB_CONNECTION=pgsql`
3. Restart Laragon

Atau tetap pakai SQLite yang sudah jalan sempurna.

## ✅ Hasil Akhir
- ✅ Backend: https://cms-backend.test
- ✅ Frontend: http://localhost:5173
- ✅ Database: SQLite (atau PostgreSQL)
- ✅ Admin login: admin@cms.local / password
- ✅ SSL certificate otomatis
- ✅ Virtual host otomatis

## 🎉 Keunggulan Setup Ini
1. **Professional development environment**
2. **Multiple projects** - Bisa tambah project lain
3. **Easy domain management** - Setiap project punya domain .test
4. **Perfect for Laravel** - Optimized untuk Laravel
5. **Zero configuration** - Semua otomatis

**Laragon adalah solusi terbaik untuk development Laravel di Windows!**