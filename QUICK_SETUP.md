# 🚀 QUICK SETUP - Jalankan CMS dalam 5 Menit

## Step 1: Download & Install XAMPP
1. Download XAMPP: https://www.apachefriends.org/download.html
2. Install XAMPP (pilih Apache + MySQL + PHP)
3. Start **Apache** dari XAMPP Control Panel

## Step 2: Setup Virtual Host (Opsional)
Buka file: `C:\xampp\apache\conf\extra\httpd-vhosts.conf`
Tambahkan:
```apache
<VirtualHost *:80>
    DocumentRoot "F:/Antigravity/Projects/website-iamjos/backend/public"
    ServerName cms.local
    <Directory "F:/Antigravity/Projects/website-iamjos/backend/public">
        AllowOverride All
        Require all granted
        Options Indexes FollowSymLinks
    </Directory>
</VirtualHost>
```

## Step 3: Update Hosts File (Opsional)
Buka sebagai Admin: `C:\Windows\System32\drivers\etc\hosts`
Tambahkan:
```
127.0.0.1    cms.local
```

## Step 4: Update Frontend Configuration
Edit file: `frontend/.env`
```
VITE_API_URL=http://cms.local/api
```
Atau jika tidak setup virtual host:
```
VITE_API_URL=http://localhost/website-iamjos/backend/public/api
```

## Step 5: Restart Frontend
```bash
cd frontend
npm run dev
```

## Step 6: Setup Database dengan XAMPP PHP
```bash
# Gunakan PHP XAMPP untuk setup database
C:\xampp\php\php.exe artisan migrate:fresh --seed --force
```

## 🎉 Akses Aplikasi:
- **Frontend**: http://localhost:5173
- **Backend**: http://cms.local atau http://localhost/website-iamjos/backend/public
- **Admin Login**: admin@cms.local / password

## ⚡ Mengapa XAMPP?
- ✅ PHP extensions sudah dikonfigurasi dengan benar
- ✅ Apache web server yang stabil  
- ✅ Tidak ada masalah dengan built-in server
- ✅ Support PostgreSQL dan MySQL
- ✅ GUI management yang mudah

## 🔧 Troubleshooting:
Jika masih error, restart Apache dan pastikan:
1. Apache running di port 80
2. File .htaccess ada di public folder
3. mod_rewrite enabled di Apache
4. PHP version 8.1+ di XAMPP