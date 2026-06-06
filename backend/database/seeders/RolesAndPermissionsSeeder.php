<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Clear cached permissions
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $guard = 'web';

        // ─── Define all permissions ───────────────────────────────────────────

        $permissions = [
            // User management
            'users.view',
            'users.create',
            'users.edit',
            'users.delete',
            'users.assign-role',

            // Pages
            'pages.view',
            'pages.create',
            'pages.edit',
            'pages.delete',
            'pages.publish',

            // Posts
            'posts.view',
            'posts.create',
            'posts.edit',
            'posts.delete',
            'posts.publish',

            // Media
            'media.view',
            'media.upload',
            'media.delete',

            // Menus
            'menus.view',
            'menus.create',
            'menus.edit',
            'menus.delete',

            // Homepage
            'homepage.view',
            'homepage.edit',

            // Categories & Tags
            'taxonomy.view',
            'taxonomy.create',
            'taxonomy.edit',
            'taxonomy.delete',

            // Dashboard
            'dashboard.view',

            // Settings (system-level)
            'settings.view',
            'settings.edit',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => $guard]);
        }

        // ─── Create roles and assign permissions ──────────────────────────────

        // super_admin — full access (all permissions)
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => $guard]);
        $superAdmin->syncPermissions($permissions);

        // admin — everything except settings.view and settings.edit
        $adminPermissions = array_filter(
            $permissions,
            fn (string $p) => ! in_array($p, ['settings.view', 'settings.edit'], true)
        );
        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => $guard]);
        $admin->syncPermissions(array_values($adminPermissions));

        // editor — pages.*, posts.*, media.*, taxonomy.*, dashboard.view
        //          but NOT pages.delete or posts.delete
        $editorPermissions = [
            'pages.view',
            'pages.create',
            'pages.edit',
            'pages.publish',
            'posts.view',
            'posts.create',
            'posts.edit',
            'posts.publish',
            'media.view',
            'media.upload',
            'media.delete',
            'taxonomy.view',
            'taxonomy.create',
            'taxonomy.edit',
            'taxonomy.delete',
            'dashboard.view',
        ];
        $editor = Role::firstOrCreate(['name' => 'editor', 'guard_name' => $guard]);
        $editor->syncPermissions($editorPermissions);

        // viewer — read-only
        $viewerPermissions = [
            'dashboard.view',
            'pages.view',
            'posts.view',
            'media.view',
            'menus.view',
            'homepage.view',
            'taxonomy.view',
        ];
        $viewer = Role::firstOrCreate(['name' => 'viewer', 'guard_name' => $guard]);
        $viewer->syncPermissions($viewerPermissions);

        // ─── Create default Super Admin user ──────────────────────────────────

        $superAdminUser = User::firstOrCreate(
            ['email' => 'admin@cms.local'],
            [
                'name'      => 'Super Admin',
                'password'  => Hash::make('password'),
                'is_active' => true,
            ]
        );

        // Assign the super_admin role (idempotent)
        if (! $superAdminUser->hasRole('super_admin')) {
            $superAdminUser->assignRole($superAdmin);
        }

        $this->command->info('Roles and permissions seeded successfully.');
        $this->command->info('Default super admin created: admin@cms.local / password');
    }
}
