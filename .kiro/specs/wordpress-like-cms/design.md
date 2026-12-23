# Design Document

## Overview

A focused headless CMS built on Laravel 13 (API) + React 18 + Vite (SPA) + PostgreSQL (production target) / SQLite (local development). The admin panel manages all content; the public frontend renders it. No plugin system, no theme system, no comments. (Note: `i18next`/`react-i18next` packages are currently installed in `frontend/package.json` for optional future use.)

### System Architecture

```mermaid
graph TB
    subgraph "Browser"
        AdminSPA["Admin SPA (React + Vite)"]
        PublicSPA["Public Frontend (React + Vite)"]
    end

    subgraph "Laravel API (backend/)"
        Routes["routes/api.php"]
        MW["Auth + RBAC Middleware (JWT / spatie/permission)"]
        Controllers["Controllers (Api/)"]
        Services["Services/"]
        Models["Eloquent Models"]
    end

    subgraph "Storage"
        PG["PostgreSQL"]
        Disk["Local Disk / S3 (media)"]
    end

    AdminSPA -- "Axios /api/..." --> Routes
    PublicSPA -- "Axios /api/public/..." --> Routes
    Routes --> MW --> Controllers --> Services --> Models --> PG
    Services --> Disk
```

## Architecture

### Backend (Laravel 13)

**Layer structure**: Routes → Middleware → Controllers → Services → Models (Eloquent).

- `routes/api.php` — all REST endpoints grouped by module
- `app/Http/Controllers/Api/` — thin controllers; delegate to services
- `app/Services/` — business logic (slug generation, thumbnail dispatch, role checks)
- `app/Models/` — Eloquent models with relationships
- `app/Http/Requests/` — Form Request validation per operation

**Auth**: `tymon/jwt-auth` issues tokens on `/api/auth/login` (deactivated users with `is_active = false` are rejected and their token invalidated). Every protected route passes through `auth:api` middleware. Role/permission checks use `spatie/laravel-permission` (using the default `'web'` guard consistent with `App\Models\User`) applied per route group (`role:...`) and controller middleware (`permission:...`).

**Four roles**: `super_admin`, `admin`, `editor`, `viewer` — seeded at install time.

### Frontend (React 18 + Vite + TypeScript)

```
frontend/src/
├── api/                    # Axios instance + per-module API functions
├── features/
│   ├── auth/               # Login page, auth context, JWT storage
│   ├── users/              # User list, create/edit (admin+)
│   ├── menus/              # Menu builder with drag-and-drop
│   ├── pages/              # Page list, editor (rich text + page builder)
│   ├── posts/              # Blog / News / Events list + editor
│   ├── homepage/           # Homepage section editor
│   ├── media/              # Media grid + uploader + picker
│   └── page-builder/       # Block canvas + block config panels
├── shared/
│   ├── components/         # Button, Input, Modal, DataTable, MediaPicker
│   ├── hooks/              # useAuth, usePagination, useDebounce
│   └── types/              # Shared TS interfaces
├── public-site/            # Public pages, post listing/detail, homepage
└── layouts/
    ├── AdminLayout.tsx      # Sidebar + topbar
    └── PublicLayout.tsx     # Header + footer nav
```

**State**: React Query for server state; Context API for auth session. No Redux.

## Components and Interfaces

### Core Service Classes

**AuthService** (`app/Services/AuthService.php`)
- `register(array $data): User` — validates, hashes password, creates user
- `login(string $email, string $password): string` — returns JWT token
- `logout(string $token): void` — invalidates token

**MenuService** (`app/Services/MenuService.php`)
- `create(array $data): Menu`
- `addItem(int $menuId, array $data): MenuItem`
- `reorderItems(int $menuId, array $orderedIds): void`
- `assignPosition(int $menuId, string $position): void`

**PageService** (`app/Services/PageService.php`)
- `create(array $data): Page` — auto-generates slug
- `update(int $id, array $data): Page`
- `publish(int $id): Page` — sets status + published_at
- `saveBuilderLayout(int $id, array $blocks): Page`

**PostService** (`app/Services/PostService.php`)
- Similar to PageService, plus:
- `attachCategories(int $postId, array $categoryIds): void`
- `attachTags(int $postId, array $tagIds): void`

**MediaService** (`app/Services/MediaService.php`)
- `upload(UploadedFile $file, int $uploaderId): Media` — stores file, generates thumbnails
- `delete(int $id): void` — removes file and record
- `generateThumbnails(string $filePath, string $mimeType): array` — uses GD / Imagick

**HomepageService** (`app/Services/HomepageService.php`)
- `getConfig(): HomepageConfig` — fetches single row
- `update(array $data): HomepageConfig` — updates single row

### Key Interfaces

```php
interface SlugGeneratorInterface {
    public function generate(string $title, ?string $tableName): string;
}

interface ThumbnailGeneratorInterface {
    public function generate(string $originalPath, int $width, int $height): string;
}

interface RolePermissionCheckerInterface {
    public function userHasPermission(User $user, string $permission): bool;
}
```

## Data Models

### Eloquent Models

All models extend `Illuminate\Database\Eloquent\Model` and use timestamps (`created_at`, `updated_at`).

```php
// app/Models/User.php
class User extends Authenticatable {
    protected $fillable = ['name', 'email', 'password', 'is_active'];
    protected $hidden = ['password'];
    protected $casts = ['is_active' => 'boolean'];
    
    public function pages() { return $this->hasMany(Page::class, 'author_id'); }
    public function posts() { return $this->hasMany(Post::class, 'author_id'); }
    public function media() { return $this->hasMany(Media::class, 'uploader_id'); }
}

// app/Models/Menu.php
class Menu extends Model {
    protected $fillable = ['name', 'position'];
    
    public function items() { return $this->hasMany(MenuItem::class)->orderBy('sort_order'); }
}

// app/Models/MenuItem.php
class MenuItem extends Model {
    protected $fillable = ['menu_id', 'parent_id', 'label', 'url', 'sort_order'];
    
    public function menu() { return $this->belongsTo(Menu::class); }
    public function parent() { return $this->belongsTo(MenuItem::class, 'parent_id'); }
    public function children() { return $this->hasMany(MenuItem::class, 'parent_id')->orderBy('sort_order'); }
}

// app/Models/Page.php
class Page extends Model {
    protected $fillable = ['title', 'slug', 'content', 'builder_layout', 'status', 'meta_title', 'meta_description', 'author_id', 'published_at'];
    protected $casts = ['builder_layout' => 'array', 'published_at' => 'datetime'];
    
    public function author() { return $this->belongsTo(User::class, 'author_id'); }
    
    public static function boot() {
        parent::boot();
        static::creating(function ($page) {
            if (!$page->slug) {
                $page->slug = Str::slug($page->title);
            }
        });
    }
}

// app/Models/Post.php
class Post extends Model {
    protected $fillable = ['type', 'title', 'slug', 'content', 'status', 'featured_image_id', 'meta_title', 'meta_description', 'author_id', 'event_start_date', 'event_end_date', 'event_location', 'published_at'];
    protected $casts = ['event_start_date' => 'datetime', 'event_end_date' => 'datetime', 'published_at' => 'datetime'];
    
    public function author() { return $this->belongsTo(User::class, 'author_id'); }
    public function featuredImage() { return $this->belongsTo(Media::class, 'featured_image_id'); }
    public function categories() { return $this->belongsToMany(Category::class, 'post_category'); }
    public function tags() { return $this->belongsToMany(Tag::class, 'post_tag'); }
}

// app/Models/Category.php, Tag.php — similar structure with slug

// app/Models/Media.php
class Media extends Model {
    protected $fillable = ['original_filename', 'file_path', 'thumbnail_300', 'thumbnail_800', 'file_size', 'mime_type', 'uploader_id'];
    
    public function uploader() { return $this->belongsTo(User::class, 'uploader_id'); }
}

// app/Models/HomepageConfig.php
class HomepageConfig extends Model {
    protected $table = 'homepage_config';
    public $timestamps = false; // single row pattern, manually update updated_at
    protected $casts = ['builder_layout' => 'array'];
}

// app/Models/Setting.php
class Setting extends Model {
    protected $fillable = ['key', 'value'];
    public static function get(string $key, $default = null) {
        return static::where('key', $key)->value('value') ?? $default;
    }
    public static function set(string $key, $value): void {
        static::updateOrCreate(['key' => $key], ['value' => $value]);
    }
}
```

## Database Schema

```sql
-- Users (managed by Laravel default migration + spatie/laravel-permission)
CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,          -- bcrypt
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);

-- Spatie permission tables: roles, permissions, model_has_roles,
-- model_has_permissions, role_has_permissions (auto-generated by package)

-- Menus
CREATE TABLE menus (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    position    VARCHAR(20),                    -- 'header' | 'footer' | NULL
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);

CREATE TABLE menu_items (
    id          BIGSERIAL PRIMARY KEY,
    menu_id     BIGINT NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
    parent_id   BIGINT REFERENCES menu_items(id) ON DELETE CASCADE,
    label       VARCHAR(255) NOT NULL,
    url         VARCHAR(500) NOT NULL,
    sort_order  INT NOT NULL DEFAULT 0,
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);
CREATE INDEX idx_menu_items_menu ON menu_items(menu_id);
CREATE INDEX idx_menu_items_parent ON menu_items(parent_id);

-- Pages
CREATE TABLE pages (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(500) NOT NULL,
    slug            VARCHAR(200) UNIQUE NOT NULL,
    content         TEXT,                       -- rich text HTML
    builder_layout  JSONB,                      -- page builder blocks (null if using rich text)
    status          VARCHAR(20) NOT NULL DEFAULT 'draft',  -- 'draft' | 'published'
    meta_title      VARCHAR(255),
    meta_description VARCHAR(500),
    author_id       BIGINT NOT NULL REFERENCES users(id),
    published_at    TIMESTAMP,
    created_at      TIMESTAMP,
    updated_at      TIMESTAMP
);
CREATE INDEX idx_pages_slug ON pages(slug);
CREATE INDEX idx_pages_status ON pages(status);

-- Posts (Blog, News, Events)
CREATE TABLE posts (
    id              BIGSERIAL PRIMARY KEY,
    type            VARCHAR(20) NOT NULL,       -- 'blog' | 'news' | 'event'
    title           VARCHAR(500) NOT NULL,
    slug            VARCHAR(200) UNIQUE NOT NULL,
    content         TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft',
    featured_image_id BIGINT REFERENCES media(id) ON DELETE SET NULL,
    meta_title      VARCHAR(255),
    meta_description VARCHAR(500),
    author_id       BIGINT NOT NULL REFERENCES users(id),
    event_start_date TIMESTAMP,                 -- Event type only
    event_end_date   TIMESTAMP,                 -- Event type only
    event_location   VARCHAR(500),              -- Event type only
    published_at    TIMESTAMP,
    created_at      TIMESTAMP,
    updated_at      TIMESTAMP
);
CREATE INDEX idx_posts_type ON posts(type);
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published ON posts(published_at DESC);

-- Taxonomies
CREATE TABLE categories (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    slug        VARCHAR(200) UNIQUE NOT NULL
);

CREATE TABLE tags (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    slug        VARCHAR(200) UNIQUE NOT NULL
);

CREATE TABLE post_category (
    post_id     BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, category_id)
);

CREATE TABLE post_tag (
    post_id     BIGINT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    tag_id      BIGINT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
);

-- Media
CREATE TABLE media (
    id              BIGSERIAL PRIMARY KEY,
    original_filename VARCHAR(255) NOT NULL,
    file_path       VARCHAR(500) NOT NULL,
    thumbnail_300   VARCHAR(500),
    thumbnail_800   VARCHAR(500),
    file_size       BIGINT NOT NULL,            -- bytes
    mime_type       VARCHAR(100) NOT NULL,
    uploader_id     BIGINT NOT NULL REFERENCES users(id),
    created_at      TIMESTAMP
);
CREATE INDEX idx_media_mime ON media(mime_type);

-- Homepage Configuration
CREATE TABLE homepage_config (
    id                  BIGSERIAL PRIMARY KEY,
    hero_title          VARCHAR(255),
    hero_subtitle       VARCHAR(500),
    hero_cta_label      VARCHAR(100),
    hero_cta_url        VARCHAR(500),
    hero_bg_image_id    BIGINT REFERENCES media(id),
    feature_block_1_enabled BOOLEAN DEFAULT FALSE,
    feature_block_1_icon_id BIGINT REFERENCES media(id),
    feature_block_1_title   VARCHAR(255),
    feature_block_1_desc    TEXT,
    feature_block_2_enabled BOOLEAN DEFAULT FALSE,
    feature_block_2_icon_id BIGINT REFERENCES media(id),
    feature_block_2_title   VARCHAR(255),
    feature_block_2_desc    TEXT,
    feature_block_3_enabled BOOLEAN DEFAULT FALSE,
    feature_block_3_icon_id BIGINT REFERENCES media(id),
    feature_block_3_title   VARCHAR(255),
    feature_block_3_desc    TEXT,
    builder_layout      JSONB,                  -- alt: full page builder
    updated_at          TIMESTAMP
);
-- Single row config pattern

-- Settings (general site settings)
CREATE TABLE settings (
    id          BIGSERIAL PRIMARY KEY,
    key         VARCHAR(100) UNIQUE NOT NULL,
    value       TEXT,                           -- JSON-encoded if complex
    updated_at  TIMESTAMP
);
```

### Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ PAGES : creates
    USERS ||--o{ POSTS : creates
    USERS ||--o{ MEDIA : uploads
    MENUS ||--o{ MENU_ITEMS : contains
    MENU_ITEMS ||--o{ MENU_ITEMS : nested
    POSTS }o--o{ CATEGORIES : tagged
    POSTS }o--o{ TAGS : tagged
    POSTS ||--o| MEDIA : featured_image
    HOMEPAGE_CONFIG ||--o| MEDIA : hero_bg
    HOMEPAGE_CONFIG ||--o{ MEDIA : feature_icons
```

## API Endpoint List

All protected routes require `Authorization: Bearer <jwt>`. Public routes are prefixed `/api/public/`.

### Auth
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Issue JWT token |
| POST | `/api/auth/logout` | authenticated | Invalidate token |
| GET | `/api/auth/me` | authenticated | Current user profile |

### Users
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/users` | admin+ | List users (paginated) |
| POST | `/api/users` | super_admin | Create user |
| GET | `/api/users/{id}` | admin+ | Get user |
| PUT | `/api/users/{id}` | super_admin | Update user |
| PATCH | `/api/users/{id}/role` | super_admin, admin | Assign role |
| DELETE | `/api/users/{id}` | super_admin | Deactivate user |

### Menus
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/menus` | admin+ | List menus |
| POST | `/api/menus` | admin+ | Create menu |
| GET | `/api/menus/{id}` | admin+ | Get menu with items |
| PUT | `/api/menus/{id}` | admin+ | Update menu |
| DELETE | `/api/menus/{id}` | admin+ | Delete menu |
| POST | `/api/menus/{id}/items` | admin+ | Add menu item |
| PUT | `/api/menus/{id}/items/reorder` | admin+ | Save item order |
| PUT | `/api/menus/{id}/items/{itemId}` | admin+ | Update item |
| DELETE | `/api/menus/{id}/items/{itemId}` | admin+ | Delete item |
| PUT | `/api/menus/{id}/assign-position` | admin+ | Set header/sidebar/footer |
| GET | `/api/public/menus/{position}` | public | Get menu by position |

### Pages
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/pages` | editor+ | List pages (paginated) |
| POST | `/api/pages` | editor+ | Create page |
| GET | `/api/pages/{id}` | editor+ | Get page |
| PUT | `/api/pages/{id}` | editor+ | Update page |
| DELETE | `/api/pages/{id}` | editor+ | Delete page |
| PATCH | `/api/pages/{id}/publish` | editor+ | Publish page |
| PATCH | `/api/pages/{id}/unpublish` | editor+ | Revert to draft |
| GET | `/api/public/pages/{slug}` | public | Get published page |

### Posts (Blog / News / Events)
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/posts?type={type}` | editor+ | List posts by type (paginated) |
| POST | `/api/posts` | editor+ | Create post |
| GET | `/api/posts/{id}` | editor+ | Get post |
| PUT | `/api/posts/{id}` | editor+ | Update post |
| DELETE | `/api/posts/{id}` | editor+ | Delete post |
| PATCH | `/api/posts/{id}/publish` | editor+ | Publish post |
| PATCH | `/api/posts/{id}/unpublish` | editor+ | Revert to draft |
| GET | `/api/categories` | editor+ | List categories |
| POST | `/api/categories` | editor+ | Create category |
| DELETE | `/api/categories/{id}` | admin+ | Delete category |
| GET | `/api/tags` | editor+ | List tags |
| POST | `/api/tags` | editor+ | Create tag |
| DELETE | `/api/tags/{id}` | admin+ | Delete tag |
| GET | `/api/public/posts?type={type}&page={n}` | public | List published posts |
| GET | `/api/public/posts/{type}/{slug}` | public | Get published post |

### Homepage
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/homepage` | admin+ | Get current config |
| PUT | `/api/homepage` | admin+ | Update config |
| GET | `/api/public/homepage` | public | Get public config |

### Media
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/media?q={query}&type={image\|pdf}` | editor+ | List/search media |
| POST | `/api/media` | editor+ | Upload file (multipart) |
| GET | `/api/media/{id}` | editor+ | Get media record |
| DELETE | `/api/media/{id}` | editor+ | Delete file + record |

### Dashboard
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/dashboard/stats` | viewer+ | Counts for dashboard |

### Settings (Added / Actual Code)
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/settings` | super_admin | List site settings |
| PUT | `/api/settings` | super_admin | Update site settings |

### FAQs (Added / Actual Code)
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/api/faqs` | editor+ | List FAQs (paginated) |
| POST | `/api/faqs` | editor+ | Create FAQ |
| GET | `/api/faqs/{id}` | editor+ | Get FAQ |
| PUT | `/api/faqs/{id}` | editor+ | Update FAQ |
| DELETE | `/api/faqs/{id}` | editor+ | Delete FAQ |
| PUT | `/api/faqs/reorder` | editor+ | Reorder FAQs |
| GET | `/api/public/faqs` | public | List published FAQs |

## Frontend Component Structure

### Admin Panel

```
features/auth/
  LoginPage.tsx             # JWT login form
  RegisterPage.tsx          # Registration form
  AuthContext.tsx            # JWT storage + user session

features/users/
  UserList.tsx              # Paginated table + role badge
  UserForm.tsx              # Create / edit modal

features/menus/
  MenuList.tsx              # List of menus with position badges
  MenuEditor.tsx            # Item tree + drag-and-drop (react-dnd or dnd-kit)
  MenuItemForm.tsx          # Label + URL + parent picker

features/pages/
  PageList.tsx              # Table with status, slug, actions
  PageEditor.tsx            # Title, SEO fields, editor toggle (rich text | page builder)

features/posts/
  PostList.tsx              # Tabbed: Blog / News / Events
  PostEditor.tsx            # Title, type, rich text, categories, tags, event fields

features/homepage/
  HomepageEditor.tsx        # Hero fields + 3 feature blocks toggle + page builder

features/media/
  MediaGrid.tsx             # Responsive grid with search + type filter
  MediaUploader.tsx         # Drag-drop + file input, progress bar
  MediaPicker.tsx           # Modal variant for inline selection in editors

features/page-builder/
  BlockCanvas.tsx           # Sortable list of blocks (dnd-kit)
  BlockToolbar.tsx          # Add block menu (all 9 types)
  BlockConfigPanel.tsx      # Right-side panel for selected block settings
  blocks/
    HeroBlock.tsx
    TextBlock.tsx
    ImageBlock.tsx
    GalleryBlock.tsx
    CtaBlock.tsx
    TwoColumnBlock.tsx
    CardsGridBlock.tsx
    VideoEmbedBlock.tsx
    SpacerBlock.tsx
```

### Public Site

```
public-site/
  HomePage.tsx              # Renders homepage_config sections or builder layout
  PageDetail.tsx            # Renders page by slug (rich text or page builder)
  PostListing.tsx           # /blog, /news, /events with pagination
  PostDetail.tsx            # Individual post
  NotFound.tsx              # 404 page
  blocks/                   # Shared block renderers (same blocks as builder preview)
```

### Shared

```
shared/components/
  DataTable.tsx             # Generic paginated sortable table
  RichTextEditor.tsx        # TipTap or Quill wrapper
  SlugInput.tsx             # Auto-gen from title + manual edit + uniqueness indicator
  SEOFields.tsx             # meta_title + meta_description inputs
  StatusBadge.tsx           # draft / published chip
  ConfirmDialog.tsx         # Delete confirmation modal
  Pagination.tsx            # Page nav controls
```

## Page Builder Block Data Model

The `builder_layout` JSONB column stores a single JSON object with an ordered array of blocks. Each block has a `type`, a unique `id`, and `props` specific to its type.

### Top-level Structure

```json
{
  "version": 1,
  "blocks": [
    { "id": "uuid", "type": "hero", "props": { ... } },
    { "id": "uuid", "type": "text", "props": { ... } }
  ]
}
```

### Block Type Schemas

```json
// Hero
{ "id": "uuid", "type": "hero",
  "props": {
    "title": "string",
    "subtitle": "string",
    "cta_label": "string",
    "cta_url": "string",
    "bg_image_id": "number | null",
    "padding": "none | small | medium | large"
  }
}

// Text
{ "id": "uuid", "type": "text",
  "props": {
    "content": "<html rich text>",
    "padding": "none | small | medium | large"
  }
}

// Image
{ "id": "uuid", "type": "image",
  "props": {
    "media_id": "number",
    "alt": "string",
    "caption": "string",
    "padding": "none | small | medium | large"
  }
}

// Gallery
{ "id": "uuid", "type": "gallery",
  "props": {
    "media_ids": ["number"],
    "columns": 2 | 3 | 4,
    "padding": "none | small | medium | large"
  }
}

// CTA Button
{ "id": "uuid", "type": "cta",
  "props": {
    "label": "string",
    "url": "string",
    "style": "primary | secondary | outline",
    "align": "left | center | right",
    "padding": "none | small | medium | large"
  }
}

// Two-Column
{ "id": "uuid", "type": "two_column",
  "props": {
    "left_content": "<html>",
    "right_content": "<html>",
    "split": "50-50 | 60-40 | 40-60",
    "padding": "none | small | medium | large"
  }
}

// Cards Grid
{ "id": "uuid", "type": "cards_grid",
  "props": {
    "columns": 2 | 3 | 4,
    "cards": [
      { "media_id": "number | null", "title": "string", "body": "string", "cta_label": "string", "cta_url": "string" }
    ],
    "padding": "none | small | medium | large"
  }
}

// Video Embed
{ "id": "uuid", "type": "video_embed",
  "props": {
    "url": "string",           // YouTube or Vimeo URL
    "caption": "string",
    "padding": "none | small | medium | large"
  }
}

// Spacer
{ "id": "uuid", "type": "spacer",
  "props": {
    "size": "xs | sm | md | lg | xl"
  }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid Credentials Issue JWT

*For any* registered user with correct email and password, the authentication endpoint SHALL return a valid JWT token that can be used in subsequent authenticated requests.

**Validates: Requirements 1.2**

### Property 2: Invalid Credentials Rejected

*For any* credential input that does not match a registered user (wrong email, wrong password, or both), the authentication endpoint SHALL return a 401 response and SHALL NOT issue a token.

**Validates: Requirements 1.3**

### Property 3: Passwords Stored as Bcrypt Hashes

*For any* password string submitted during registration, the value stored in the `users.password` column SHALL be a bcrypt hash and SHALL NOT equal the plaintext input.

**Validates: Requirements 1.5**

### Property 4: Role Permission Enforcement

*For any* user role and any API operation, if the operation requires a permission not held by that role, the API SHALL return 403 Forbidden and SHALL NOT execute the operation. If the role does hold the required permission, the operation SHALL proceed.

**Validates: Requirements 2.2, 2.3**

### Property 5: Menu Item Order Persistence

*For any* menu and any ordering of its items, saving that ordering and subsequently fetching the menu SHALL return items in the same order that was saved.

**Validates: Requirements 3.4**

### Property 6: Single Menu Per Position

*For any* menu position (`header` or `footer`), assigning a new menu to that position SHALL result in exactly one menu being assigned to that position — the previous assignment SHALL be removed.

**Validates: Requirements 3.6**

### Property 7: Published Pages Accessible, Draft Pages Not

*For any* page, if its status is `published` then the public endpoint for that slug SHALL return 200 with the page content. If its status is `draft`, the public endpoint SHALL return 404.

**Validates: Requirements 4.7, 4.8**

### Property 8: Slug Uniqueness and Format

*For any* auto-generated or manually entered slug, the system SHALL reject the save operation if the slug already exists for another record. Every accepted slug SHALL contain only lowercase letters, digits, and hyphens.

**Validates: Requirements 4.2, 4.3, 6.3**

### Property 9: Media Upload Size Enforcement

*For any* file upload where the file size exceeds 10 MB, the Media_Manager SHALL reject the upload with a descriptive error. Files at or below 10 MB SHALL be accepted (subject to type validation).

**Validates: Requirements 7.2**

### Property 10: Thumbnail Generation for Images

*For any* successfully uploaded JPEG, PNG, or WebP file, the Media_Manager SHALL generate and store thumbnail variants at 300×300 and 800×600 pixels, and those paths SHALL be non-null in the database record.

**Validates: Requirements 7.3**

### Property 11: Media Metadata Completeness

*For any* successfully uploaded file, the stored media record SHALL contain non-null values for: `original_filename`, `file_path`, `file_size`, `mime_type`, `uploader_id`, and `created_at`.

**Validates: Requirements 7.4**

### Property 12: Media Deletion Completeness

*For any* media record that is deleted, both the file on disk (or object store) AND the database record SHALL be absent after the operation completes. No orphaned records or files SHALL remain.

**Validates: Requirements 7.7, 7.8**

### Property 13: Page Builder Layout Round-Trip

*For any* block layout (array of blocks with type and props), saving the layout to a page or homepage and then fetching that record SHALL return an equivalent block layout — same block count, same order, same type and props for each block.

**Validates: Requirements 8.6, 8.7**

### Property 14: API Validation Returns 400 with Messages

*For any* API endpoint called with invalid input (missing required fields, wrong types, or format violations), the response SHALL have HTTP status 400 and the body SHALL include field-level error messages identifying which fields are invalid.

**Validates: Requirements 9.4**

### Property 15: Pagination Non-Overlap and Completeness

*For any* paginated list endpoint with a stable dataset, iterating through all pages SHALL yield every record exactly once — no record SHALL appear on two pages, and no record SHALL be omitted.

**Validates: Requirements 9.5**

## Error Handling

### HTTP Status Codes

| Status | When |
|--------|------|
| 200 | Successful read / update |
| 201 | Successful create |
| 400 | Validation failure — body contains `{ errors: { field: [messages] } }` |
| 401 | Missing or invalid JWT |
| 403 | Valid JWT but insufficient role/permission |
| 404 | Resource or published page not found |
| 422 | Unprocessable entity (business rule violation, e.g. duplicate slug) |
| 500 | Unexpected server error — generic message, details in logs only |

### Frontend Error Handling

- React Query `onError` callbacks display a toast notification (non-crashing)
- 401 responses trigger automatic logout and redirect to `/admin/login`
- 403 responses show an inline "You don't have permission" banner
- Form submissions show field-level errors from 400 responses next to each input
- 500 errors show a generic "Something went wrong" message with a retry button

### Backend Error Handling

- A global `Handler.php` exception renderer formats all exceptions as JSON
- `ValidationException` → 400 with Laravel's field error structure
- `AuthenticationException` → 401
- `AuthorizationException` / `UnauthorizedException` (Spatie) → 403
- `ModelNotFoundException` → 404
- All unhandled exceptions → 500 (stack trace logged, not exposed)

## Testing Strategy

### Unit / Feature Tests (PHPUnit)

- **Auth**: register, login (valid/invalid), logout, token expiry
- **RBAC**: each role attempting permitted and forbidden operations
- **Slug generation**: auto-generation, collision handling, manual override validation
- **Media validation**: file type acceptance/rejection, size limit enforcement
- **Menu ordering**: reorder save + retrieval round-trip
- **Page/Post publish state**: draft → 404 on public endpoint, published → 200

### Property-Based Tests (PHPUnit + [eris](https://github.com/giorgiosironi/eris) or hand-rolled generators)

Each of the 15 Correctness Properties above maps to a property test running ≥100 iterations with random inputs. Key generators needed:

- **Random credentials**: valid registered users, invalid email/password combos
- **Random slugs**: valid format strings, invalid strings with special chars
- **Random file metadata**: varying sizes around the 10 MB boundary
- **Random block layouts**: arrays of 1–20 blocks with random types and props
- **Random paginated datasets**: 0–200 records with varying page sizes

### Frontend Tests (Vitest + React Testing Library)

- Component rendering: each block type renders without error
- MediaPicker: search filters results correctly
- SlugInput: sanitises title to valid slug format
- Admin route guards: unauthenticated redirect, role-based visibility

### Integration Tests

- Full upload → thumbnail → retrieval flow
- Page publish → public fetch flow
- Menu assignment → public menu fetch by position
