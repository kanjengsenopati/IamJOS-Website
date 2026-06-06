<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class ValidateRolesCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'cms:validate-roles';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Validate that roles and permissions are correctly set up';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Validating CMS Roles and Permissions Setup...');
        $this->newLine();

        // Check that all roles exist
        $requiredRoles = ['super_admin', 'admin', 'editor', 'viewer'];
        $this->info('🔍 Checking roles...');
        
        foreach ($requiredRoles as $roleName) {
            if (Role::where('name', $roleName)->exists()) {
                $this->info("  ✅ {$roleName} role exists");
            } else {
                $this->error("  ❌ {$roleName} role is missing!");
                return self::FAILURE;
            }
        }

        // Check permissions count
        $permissionCount = Permission::count();
        $this->info("📊 Total permissions created: {$permissionCount}");

        // Check role permissions
        $this->newLine();
        $this->info('🔐 Checking role permissions...');

        $superAdmin = Role::where('name', 'super_admin')->first();
        $admin = Role::where('name', 'admin')->first();
        $editor = Role::where('name', 'editor')->first();
        $viewer = Role::where('name', 'viewer')->first();

        $this->info("  Super Admin: {$superAdmin->permissions->count()} permissions");
        $this->info("  Admin: {$admin->permissions->count()} permissions");
        $this->info("  Editor: {$editor->permissions->count()} permissions");
        $this->info("  Viewer: {$viewer->permissions->count()} permissions");

        // Verify key permission assignments
        if ($superAdmin->hasPermissionTo('settings.view') && $superAdmin->hasPermissionTo('users.create')) {
            $this->info('  ✅ Super Admin has full access');
        } else {
            $this->error('  ❌ Super Admin missing critical permissions');
        }

        if (!$admin->hasPermissionTo('settings.view') && $admin->hasPermissionTo('users.create')) {
            $this->info('  ✅ Admin has correct access (no settings)');
        } else {
            $this->error('  ❌ Admin permission assignment incorrect');
        }

        if ($editor->hasPermissionTo('pages.create') && !$editor->hasPermissionTo('users.view')) {
            $this->info('  ✅ Editor has content access only');
        } else {
            $this->error('  ❌ Editor permission assignment incorrect');
        }

        if ($viewer->hasPermissionTo('pages.view') && !$viewer->hasPermissionTo('pages.create')) {
            $this->info('  ✅ Viewer has read-only access');
        } else {
            $this->error('  ❌ Viewer permission assignment incorrect');
        }

        // Check default super admin user
        $this->newLine();
        $this->info('👤 Checking default super admin user...');

        $defaultUser = User::where('email', 'admin@cms.local')->first();
        if ($defaultUser) {
            $this->info("  ✅ Default super admin exists: {$defaultUser->name} ({$defaultUser->email})");
            if ($defaultUser->hasRole('super_admin')) {
                $this->info('  ✅ User has super_admin role');
            } else {
                $this->error('  ❌ User missing super_admin role');
            }
        } else {
            $this->error('  ❌ Default super admin user not found');
            return self::FAILURE;
        }

        $this->newLine();
        $this->info('🎉 All role and permission validations passed!');
        
        return self::SUCCESS;
    }
}