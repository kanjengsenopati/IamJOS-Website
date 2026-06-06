# Setup XAMPP untuk WordPress-like CMS

## 1. Install XAMPP
- Download dari: https://www.apachefriends.org/download.html
- Install dengan Apache + MySQL + PHP
- Start Apache dari XAMPP Control Panel

## 2. Configure Virtual Host
Tambah di `C:\xampp\apache\conf\extra\httpd-vhosts.conf`:

```apache
<VirtualHost *:80>
    DocumentRoot "F:/Antigravity/Projects/website-iamjos/backend/public"
    ServerName cms.local
    <Directory "F:/Antigravity/Projects/website-iamjos/backend/public">
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

## 3. Update hosts file
Tambah di `C:\Windows\System32\drivers\etc\hosts`:
```
127.0.0.1    cms.local
```

## 4. Update Frontend .env
```
VITE_API_URL=http://cms.local/api
```

## 5. Akses Aplikasi
- Frontend: http://localhost:5173
- Backend: http://cms.local
- API: http://cms.local/api

## Login Info:
- Email: admin@cms.local
- Password: password