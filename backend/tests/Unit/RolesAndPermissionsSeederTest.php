<?php

namespace Tests\Unit;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RolesAndPermissionsSeederTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that the seeder creates all required roles.
     */
    public function test_creates_all_required_roles(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $this->assertDatabaseHas('roles', ['name' => 'super_admin']);
        $this->assertDatabaseHas('roles', ['name' => 'admin']);
        $this->assertDatabaseHas('roles', ['name' => 'editor']);
        $this->assertDatabaseHas('roles', ['name' => 'viewer']);
    }

    /**
     * Test that super_admin has all permissions.
     */
    public function test_super_admin_has_all_permissions(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $superAdmin = Role::where('name', 'super_admin')->first();
        $allPermissions = Permission::all();

        foreach ($allPermissions as $permission) {
            $this->assertTrue(
                $superAdmin->hasPermissionTo($permission),
                "Super admin should have {$permission->name} permission"
            );
        }
    }

    /**
     * Test that admin doesn't have settings permissions.
     */
    public function test_admin_excludes_settings_permissions(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $admin = Role::where('name', 'admin')->first();
        
        $this->assertFalse($admin->hasPermissionTo('settings.view'));
        $this->assertFalse($admin->hasPermissionTo('settings.edit'));
        
        // But should have other permissions
        $this->assertTrue($admin->hasPermissionTo('users.view'));
        $this->assertTrue($admin->hasPermissionTo('pages.create'));
    }

    /**
     * Test that editor has content permissions but not user management.
     */
    public function test_editor_has_content_permissions_only(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $editor = Role::where('name', 'editor')->first();
        
        // Should have content permissions
        $this->assertTrue($editor->hasPermissionTo('pages.view'));
        $this->assertTrue($editor->hasPermissionTo('pages.create'));
        $this->assertTrue($editor->hasPermissionTo('pages.edit'));
        $this->assertTrue($editor->hasPermissionTo('pages.publish'));
        $this->assertTrue($editor->hasPermissionTo('posts.create'));
        $this->assertTrue($editor->hasPermissionTo('media.upload'));
        
        // Should NOT have user management
        $this->assertFalse($editor->hasPermissionTo('users.view'));
        $this->assertFalse($editor->hasPermissionTo('users.create'));
        $this->assertFalse($editor->hasPermissionTo('settings.view'));
    }

    /**
     * Test that viewer has only read permissions.
     */
    public function test_viewer_has_only_read_permissions(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $viewer = Role::where('name', 'viewer')->first();
        
        // Should have view permissions
        $this->assertTrue($viewer->hasPermissionTo('dashboard.view'));
        $this->assertTrue($viewer->hasPermissionTo('pages.view'));
        $this->assertTrue($viewer->hasPermissionTo('posts.view'));
        $this->assertTrue($viewer->hasPermissionTo('media.view'));
        
        // Should NOT have create/edit/delete permissions
        $this->assertFalse($viewer->hasPermissionTo('pages.create'));
        $this->assertFalse($viewer->hasPermissionTo('posts.create'));
        $this->assertFalse($viewer->hasPermissionTo('media.upload'));
        $this->assertFalse($viewer->hasPermissionTo('users.view'));
    }

    /**
     * Test that a default super admin user is created.
     */
    public function test_creates_default_super_admin_user(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $user = User::where('email', 'admin@cms.local')->first();
        
        $this->assertNotNull($user);
        $this->assertEquals('Super Admin', $user->name);
        $this->assertTrue($user->is_active);
        $this->assertTrue($user->hasRole('super_admin'));
    }

    /**
     * Test that seeder is idempotent (can be run multiple times).
     */
    public function test_seeder_is_idempotent(): void
    {
        // Run seeder twice
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        // Should still have exactly 4 roles and 1 super admin user
        $this->assertEquals(4, Role::count());
        $this->assertEquals(1, User::where('email', 'admin@cms.local')->count());
        
        $user = User::where('email', 'admin@cms.local')->first();
        $this->assertTrue($user->hasRole('super_admin'));
    }

    /**
     * Test that all expected permissions are created.
     */
    public function test_creates_all_expected_permissions(): void
    {
        $this->artisan('db:seed', ['--class' => RolesAndPermissionsSeeder::class]);

        $expectedPermissions = [
            // User management
            'users.view', 'users.create', 'users.edit', 'users.delete', 'users.assign-role',
            // Pages
            'pages.view', 'pages.create', 'pages.edit', 'pages.delete', 'pages.publish',
            // Posts
            'posts.view', 'posts.create', 'posts.edit', 'posts.delete', 'posts.publish',
            // Media
            'media.view', 'media.upload', 'media.delete',
            // Menus
            'menus.view', 'menus.create', 'menus.edit', 'menus.delete',
            // Homepage
            'homepage.view', 'homepage.edit',
            // Taxonomy
            'taxonomy.view', 'taxonomy.create', 'taxonomy.edit', 'taxonomy.delete',
            // Dashboard
            'dashboard.view',
            // Settings
            'settings.view', 'settings.edit',
        ];

        foreach ($expectedPermissions as $permission) {
            $this->assertDatabaseHas('permissions', ['name' => $permission]);
        }
    }
}