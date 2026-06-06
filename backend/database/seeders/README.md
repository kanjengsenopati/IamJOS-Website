# Database Seeders

## RolesAndPermissionsSeeder

This seeder sets up the complete role-based access control (RBAC) system for the CMS.

### Roles Created

1. **super_admin** - Full system access including system settings
2. **admin** - Full content and user management, no system settings
3. **editor** - Content creation, editing, and publishing only
4. **viewer** - Read-only access to admin panel

### Permissions Structure

The seeder creates permissions organized by module:

- **User Management**: `users.view`, `users.create`, `users.edit`, `users.delete`, `users.assign-role`
- **Pages**: `pages.view`, `pages.create`, `pages.edit`, `pages.delete`, `pages.publish`
- **Posts**: `posts.view`, `posts.create`, `posts.edit`, `posts.delete`, `posts.publish`
- **Media**: `media.view`, `media.upload`, `media.delete`
- **Menus**: `menus.view`, `menus.create`, `menus.edit`, `menus.delete`
- **Homepage**: `homepage.view`, `homepage.edit`
- **Taxonomy**: `taxonomy.view`, `taxonomy.create`, `taxonomy.edit`, `taxonomy.delete`
- **Dashboard**: `dashboard.view`
- **Settings**: `settings.view`, `settings.edit`

### Default Super Admin

Creates a default super admin user:
- **Email**: `admin@cms.local`
- **Password**: `password`
- **Name**: `Super Admin`
- **Active**: `true`

### Usage

Run the seeder with:

```bash
php artisan db:seed --class=RolesAndPermissionsSeeder
```

Or as part of all seeders:

```bash
php artisan db:seed
```

The seeder is idempotent and can be run multiple times safely.

### Testing

Unit tests are available in `tests/Unit/RolesAndPermissionsSeederTest.php` to verify:

- All roles are created correctly
- Permissions are assigned according to requirements
- Default super admin user is created
- Seeder is idempotent