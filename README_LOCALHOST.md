# 🌐 WordPress-Like CMS - Localhost Preview

## 🚀 QUICK START

### ✅ Frontend (Already Running)
Frontend development server sudah berjalan di:
**http://localhost:5173/**

### 🔧 Backend Setup Required

#### Option 1: Manual via Laragon Terminal (Recommended)
1. Buka **Laragon** dari `F:\Antigravity\Projects\laragon\`
2. Klik **Start All**
3. Klik **Terminal** 
4. Jalankan commands berikut:
```bash
cd "F:\Antigravity\Projects\website-iamjos\backend"
php artisan migrate:fresh --seed
php artisan serve
```

#### Option 2: Run Batch Script
Double-click: `start-backend.bat`

## 📋 APPLICATION URLS

| Service | URL | Status |
|---------|-----|--------|
| **Frontend** | http://localhost:5173/ | ✅ Running |
| **Backend API** | http://localhost:8000/api | ⏳ Setup Required |
| **Admin Panel** | http://localhost:5173/admin/login | ⏳ Backend Required |
| **Public Website** | http://localhost:5173/ | ⏳ Backend Required |

## 👤 DEFAULT LOGIN

Once backend is running:
- **URL**: http://localhost:5173/admin/login
- **Email**: `admin@cms.local`
- **Password**: `password`

## 🎯 WHAT YOU CAN TEST

### 🔧 Admin Panel Features
1. **Dashboard** - View site statistics
2. **User Management** - Create/edit users, assign roles
3. **Page Management** - Create pages with rich text or page builder
4. **Posts Management** - Create blog/news/events with categories
5. **Media Library** - Upload images/files with automatic thumbnails
6. **Menu Management** - Create hierarchical menus with drag-drop
7. **Homepage Configuration** - Set hero section and feature blocks

### 🌐 Public Website Features
1. **Homepage** - Customizable hero and feature sections
2. **Pages** - Rich content pages or page builder layouts
3. **Blog** - `/blog` - Blog posts with pagination
4. **News** - `/news` - News articles
5. **Events** - `/events` - Events with dates and locations
6. **SEO** - All pages have proper meta tags and URLs

### 🧱 Page Builder Features
- **9 Block Types**: Hero, Text, Image, Gallery, CTA, Two-Column, Cards, Video, Spacer
- **Drag & Drop**: Reorder blocks easily
- **Live Preview**: See changes immediately
- **Responsive**: Blocks adapt to all screen sizes

## 🔍 TESTING WORKFLOW

### 1. Setup and Login
1. Start backend (see setup instructions above)
2. Go to http://localhost:5173/admin/login
3. Login with `admin@cms.local` / `password`

### 2. Create Content
1. **Upload Media**: Go to Media Library, upload images
2. **Create Pages**: Use rich text editor or page builder
3. **Create Posts**: Add blog posts with categories/tags
4. **Configure Homepage**: Set hero section and features
5. **Setup Menus**: Create navigation menus

### 3. View Public Site
1. Open http://localhost:5173/ in new tab
2. Navigate through pages and posts
3. Test responsive design on different screen sizes

## ⚡ PERFORMANCE FEATURES

### Backend Optimizations
- **JWT Authentication** with secure token management
- **Role-Based Access Control** with granular permissions
- **Database Indexing** on frequently queried columns
- **Thumbnail Generation** (300x300 and 800x600) for images
- **Pagination** for all listing endpoints

### Frontend Optimizations
- **React Query Caching** for API responses
- **Lazy Loading** with React.lazy()
- **Optimized Bundling** with Vite
- **Responsive Images** with multiple thumbnail sizes
- **Code Splitting** by feature modules

## 🛠️ DEVELOPMENT STACK

### Backend (Laravel 13)
- **Language**: PHP 8.3+
- **Framework**: Laravel 13 with API-only structure
- **Authentication**: JWT with tymon/jwt-auth
- **Permissions**: Spatie Laravel Permission
- **Database**: PostgreSQL with Eloquent ORM
- **File Storage**: Local storage with thumbnail generation

### Frontend (React 18)
- **Language**: TypeScript
- **Framework**: React 18 with Vite
- **UI Framework**: Tailwind CSS
- **State Management**: Zustand + React Query
- **Rich Text**: TipTap editor
- **Drag & Drop**: @dnd-kit
- **Routing**: React Router DOM v6

## 📊 SYSTEM REQUIREMENTS

### Already Satisfied
✅ Node.js 23.3.0  
✅ Frontend dependencies installed  
✅ Frontend environment configured  

### Required for Backend
❌ PHP 8.3+ (available via Laragon)  
❌ PostgreSQL (available via Laragon)  
❌ Composer (available via Laragon)  

## 🚨 TROUBLESHOOTING

### Frontend Issues
- **Port 5173 in use**: The dev server will auto-increment to 5174, 5175, etc.
- **API not connecting**: Make sure backend is running on http://localhost:8000

### Backend Issues
- **PHP not found**: Use Laragon Terminal or update PATH
- **Database connection**: Ensure PostgreSQL is running in Laragon
- **Permission denied**: Run Laragon as Administrator

### Database Issues
```sql
-- If database doesn't exist, create it:
CREATE DATABASE cms_db;
```

## 📈 NEXT STEPS

1. ✅ Frontend is ready
2. 🔄 Setup backend (5 minutes)
3. 🎉 Start exploring the CMS!

**Enjoy your WordPress-like CMS experience!** 🚀