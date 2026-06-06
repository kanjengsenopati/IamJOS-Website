# Implementation Plan: WordPress-Like CMS

## Overview

Full-stack CMS built on Laravel 13 (API) + React 18 + Vite + TypeScript + PostgreSQL. Backend already has Laravel 13, tymon/jwt-auth, and spatie/laravel-permission installed. Frontend has React 18 + Vite + TypeScript + Tailwind CSS with routing scaffolded.

Tasks are grouped by feature module and ordered so each step integrates with previously completed work. No plugin system, no theme system, no comments, no i18n.

---

## Tasks

### Module 1 — Project Foundation

- [ ] 1. Create all database migrations, Eloquent models, and seeders
  - [-] 1.1 Write migrations for: `menus`, `menu_items`, `pages`, `posts`, `categories`, `tags`, `post_category`, `post_tag`, `media`, `homepage_config`, `settings`
    - Use the schema defined in the design document
    - Add indexes as specified (slug, status, type, published_at, mime_type)
    - _Requirements: 3, 4, 5, 6, 7_
  - [x] 1.2 Create Eloquent models: `Menu`, `MenuItem`, `Page`, `Post`, `Category`, `Tag`, `Media`, `HomepageConfig`, `Setting` with fillable, casts, and relationships
    - Update existing `User` model with `is_active`, role relationships, and HasRoles trait
    - _Requirements: 2, 3, 4, 6, 7_
  - [x] 1.3 Write `RolesAndPermissionsSeeder` that creates the four roles (`super_admin`, `admin`, `editor`, `viewer`) and seeds one Super Admin user
    - Wire seeder into `DatabaseSeeder`
    - _Requirements: 2.1_

---

### Module 2 — Auth & RBAC

- [x] 2. Implement backend authentication and RBAC API
  - [x] 2.1 Create `AuthService` and `AuthController` with `register`, `login`, `logout`, and `me` endpoints
    - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
    - Use tymon/jwt-auth for token issuance and invalidation
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  - [x] 2.2 Configure JWT middleware, CORS, and route groups in `routes/api.php`
    - Protect all non-public routes with `auth:api`
    - Apply spatie/permission role gates per route group as defined in the API table
    - _Requirements: 1.6, 2.2, 2.3_
  - [x] 2.3 Implement frontend auth flow: `AuthContext`, login page, protected route wrapper, and JWT storage in `localStorage`
    - Axios interceptor attaches Bearer token; 401 response triggers auto-logout redirect to `/admin/login`
    - _Requirements: 1.2, 10.4_

---

### Module 3 — Admin Shell & Dashboard

- [ ] 3. Build the admin layout, sidebar, and dashboard screen
  - [x] 3.1 Implement `AdminLayout` with responsive sidebar navigation listing permitted modules per role and a topbar with user info + logout
    - Use Plus Jakarta Sans font; hide nav items the current user's role cannot access
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  - [x] 3.2 Create `GET /api/dashboard/stats` endpoint returning counts of published pages, posts per type, total media files, and registered users
    - _Requirements: 10.5_
  - [ ] 3.3 Build `DashboardPage` component that fetches stats and renders count cards with loading state
    - _Requirements: 10.5, 10.6_

---

### Module 4 — User Management

- [x] 4. Implement user management API and admin UI
  - [x] 4.1 Create `UserController` with CRUD endpoints (`GET /api/users`, `POST /api/users`, `GET /api/users/{id}`, `PUT /api/users/{id}`, `DELETE /api/users/{id}`, `PATCH /api/users/{id}/role`)
    - Apply permission gates: list/view = admin+; create/update/delete = super_admin; assign role = super_admin + admin
    - _Requirements: 2.5, 2.6_
  - [x] 4.2 Build `UserList` (paginated table with role badge, active status, actions) and `UserForm` (create/edit modal) in `features/users/`
    - _Requirements: 2.5, 2.6, 10.3_

---

### Module 5 — Menu Manager

- [x] 5. Implement menu management API and admin UI
  - [x] 5.1 Create `MenuService` and `MenuController` with full CRUD for menus, menu items, reorder, and position assignment
    - Endpoints: `GET|POST /api/menus`, `GET|PUT|DELETE /api/menus/{id}`, `POST /api/menus/{id}/items`, `PUT /api/menus/{id}/items/reorder`, `PUT|DELETE /api/menus/{id}/items/{itemId}`, `PUT /api/menus/{id}/assign-position`
    - Enforcing single-menu-per-position: unset existing assignment before setting new one
    - `GET /api/public/menus/{position}` (unauthenticated)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [x] 5.2 Build `MenuList` (list with position badges) and `MenuEditor` (item tree with drag-and-drop reorder using dnd-kit, add/edit/delete items, parent picker for nesting, assign-position control)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

---

### Module 6 — Page Manager

- [x] 6. Implement page management API and admin UI
  - [x] 6.1 Create `PageService` and `PageController` with CRUD, publish/unpublish, and slug auto-generation
    - Endpoints: `GET|POST /api/pages`, `GET|PUT|DELETE /api/pages/{id}`, `PATCH /api/pages/{id}/publish`, `PATCH /api/pages/{id}/unpublish`
    - `GET /api/public/pages/{slug}` (unauthenticated, returns 404 for drafts)
    - Implement `SlugGenerator` service that ensures uniqueness and format (lowercase, digits, hyphens)
    - _Requirements: 4.1, 4.2, 4.3, 4.6, 4.7, 4.8_
  - [x] 6.2 Build `PageList` (table with status badge, slug, actions) and `PageEditor` (title, slug input, SEO fields, status toggle, rich text editor via TipTap, and tab to switch to Page Builder)
    - _Requirements: 4.1, 4.4, 4.5, 4.6, 4.9_

---

### Module 7 — Homepage Manager

- [ ] 7. Implement homepage configuration API and admin UI
  - [~] 7.1 Create `HomepageService` and `HomepageController` with `GET /api/homepage`, `PUT /api/homepage`, and `GET /api/public/homepage`
    - Single-row config pattern; include hero fields, 3 feature block fields, and `builder_layout`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.7_
  - [~] 7.2 Build `HomepageEditor` with hero section fields (title, subtitle, CTA label/URL, bg image picker), three toggleable feature blocks (icon/image, title, description), and a tab to switch to the Page Builder
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

---

### Module 8 — Blog / News / Events Manager

- [ ] 8. Implement posts API and admin UI
  - [~] 8.1 Create `PostService` and `PostController` with CRUD, publish/unpublish, category/tag attachment, and slug auto-generation
    - Endpoints: `GET|POST /api/posts`, `GET|PUT|DELETE /api/posts/{id}`, `PATCH /api/posts/{id}/publish`, `PATCH /api/posts/{id}/unpublish`
    - Category/tag CRUD endpoints: `GET|POST /api/categories`, `DELETE /api/categories/{id}`, `GET|POST /api/tags`, `DELETE /api/tags/{id}`
    - Public endpoints: `GET /api/public/posts?type=&page=`, `GET /api/public/posts/{type}/{slug}`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.10_
  - [~] 8.2 Build `PostList` (tabbed: Blog / News / Events) and `PostEditor` (title, type selector, rich text, slug, categories/tags multi-select, featured image picker, SEO fields; event-only: start date, end date, location)
    - _Requirements: 6.1, 6.2, 6.4, 6.7, 6.9_

---

### Module 9 — Media Manager

- [ ] 9. Implement media API and admin UI
  - [~] 9.1 Create `MediaService` and `MediaController` with upload (multipart), list/search, and delete
    - Endpoints: `GET /api/media`, `POST /api/media`, `GET /api/media/{id}`, `DELETE /api/media/{id}`
    - Validate allowed MIME types and 10 MB limit; generate 300×300 and 800×600 thumbnails for JPEG/PNG/WebP using GD/Imagick
    - Store original file under `storage/app/public/media/`; store metadata in `media` table
    - On delete: remove file + thumbnails from disk and delete DB record
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.7, 7.8_
  - [~] 9.2 Build `MediaGrid` (responsive grid, search by filename, filter by type), `MediaUploader` (drag-drop + file input with progress), and `MediaPicker` (modal variant for inline selection in editors)
    - _Requirements: 7.5, 7.6, 7.9_

---

### Module 10 — Page Builder

- [ ] 10. Implement the drag-and-drop page builder
  - [~] 10.1 Define the `builder_layout` JSON schema (TypeScript types) and create `BlockCanvas` (dnd-kit sortable list), `BlockToolbar` (add-block menu for all 9 types), and `BlockConfigPanel` (right-side config for selected block)
    - Block types: Hero, Text, Image, Gallery, CTA Button, Two-Column, Cards Grid, Video Embed, Spacer
    - Each block configurable for padding (none, small, medium, large) and block-specific props
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [~] 10.2 Create the 9 block components in `features/page-builder/blocks/` (`HeroBlock`, `TextBlock`, `ImageBlock`, `GalleryBlock`, `CtaBlock`, `TwoColumnBlock`, `CardsGridBlock`, `VideoEmbedBlock`, `SpacerBlock`)
    - VideoEmbedBlock accepts YouTube and Vimeo URLs; render live preview inside the canvas
    - _Requirements: 8.2, 8.3, 8.8, 8.9, 8.10_
  - [~] 10.3 Wire the page builder into `PageEditor` and `HomepageEditor` as the alternate tab; on save, serialize `builder_layout` JSON and send it through the existing page/homepage API endpoints
    - Backend `saveBuilderLayout` in `PageService` / `HomepageService` persists the JSONB column
    - _Requirements: 8.6, 4.9, 5.7_

---

### Module 11 — Public Frontend

- [ ] 11. Build the public-facing site
  - [~] 11.1 Create `PublicLayout` with header (renders header-position menu, including nested dropdown for items with children) and footer (renders footer-position menu)
    - Uses `GET /api/public/menus/header` and `GET /api/public/menus/footer`
    - _Requirements: 3.7, 3.8, 11.5_
  - [~] 11.2 Build `HomePage` that fetches `GET /api/public/homepage` and renders: hero section (with fallback bg color if no image), up to 3 feature blocks (enabled only), or builder layout if `builder_layout` is set
    - _Requirements: 5.4, 5.5, 5.6, 5.7, 11.2_
  - [~] 11.3 Build `PageDetail` that fetches `GET /api/public/pages/{slug}` and renders rich text content or page builder blocks; sets SEO meta title and description in `<head>`
    - Return `<NotFound />` on 404
    - _Requirements: 4.7, 4.8, 8.7, 11.1, 11.7, 11.8_
  - [~] 11.4 Build `PostListing` (for `/blog`, `/news`, `/events`) with pagination (10/page) and `PostDetail`; sets SEO meta tags; events listing shows all including past events
    - Fetches `GET /api/public/posts?type=&page=` and `GET /api/public/posts/{type}/{slug}`
    - _Requirements: 6.6, 6.8, 6.11, 6.12, 11.3, 11.4, 11.8_
  - [~] 11.5 Create `NotFound` (404 page) and wire all public routes in the router; render block components from `public-site/blocks/` (reuse/share renderers from page builder)
    - _Requirements: 11.7_

---

### Module 12 — Final Integration & Checkpoint

- [ ] 12. Final integration, shared components, and test checkpoint
  - [~] 12.1 Implement shared admin components: `DataTable` (paginated sortable), `RichTextEditor` (TipTap wrapper), `SlugInput` (auto-gen + uniqueness indicator), `SEOFields`, `StatusBadge`, `ConfirmDialog`, `Pagination`
    - _Requirements: 9.4, 9.5, 10.6, 10.7_
  - [~] 12.2 Add global Laravel exception handler (`Handler.php`) that returns JSON for all error types: `ValidationException` → 400, `AuthenticationException` → 401, `AuthorizationException` → 403, `ModelNotFoundException` → 404, unhandled → 500
    - _Requirements: 9.4, 9.6_
  - [~] 12.3 Checkpoint — Run `php artisan migrate:fresh --seed` to verify all migrations and seeders complete without errors; run `php artisan test` to verify all PHPUnit feature tests pass; fix any issues before proceeding
  - [~] 12.4 Checkpoint — Verify the full admin flow end-to-end: login → dashboard → create/publish a page using rich text → create/publish a page using page builder → upload a media file → create/publish a blog post → configure homepage → set header/footer menus → view public site; fix any integration issues found

---

## Notes

- Tasks build incrementally: each module depends on the DB layer (Module 1) and Auth (Module 2) being complete
- Shared UI components (Module 12.1) can be extracted as needed during feature module work; the final task formalizes them
- The `public-site/blocks/` renderers should reuse logic from `features/page-builder/blocks/` to keep rendering consistent
- No optional (`*`) tasks in this plan per user request — all tasks are required

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1", "2.2"] },
    { "id": 3, "tasks": ["2.3", "3.2"] },
    { "id": 4, "tasks": ["3.1", "3.3", "4.1", "5.1", "6.1", "7.1", "8.1", "9.1"] },
    { "id": 5, "tasks": ["4.2", "5.2", "6.2", "7.2", "8.2", "9.2", "10.1"] },
    { "id": 6, "tasks": ["10.2", "11.1"] },
    { "id": 7, "tasks": ["10.3", "11.2", "11.3", "11.4"] },
    { "id": 8, "tasks": ["11.5", "12.1", "12.2"] },
    { "id": 9, "tasks": ["12.3"] },
    { "id": 10, "tasks": ["12.4"] }
  ]
}
```
