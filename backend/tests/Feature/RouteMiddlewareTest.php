<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class RouteMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_public_routes_are_accessible_without_auth(): void
    {
        $response = $this->getJson('/api/public/homepage');
        $this->assertNotEquals(401, $response->getStatusCode());

        $response = $this->getJson('/api/auth/login');
        $this->assertEquals(405, $response->getStatusCode()); // Method Not Allowed for GET
    }

    public function test_protected_routes_require_jwt(): void
    {
        $response = $this->getJson('/api/dashboard/stats');
        $this->assertEquals(401, $response->getStatusCode());

        $response = $this->getJson('/api/users');
        $this->assertEquals(401, $response->getStatusCode());
    }

    public function test_role_middleware_enforces_permissions(): void
    {
        // Create viewer user (lowest permission)
        $viewer = User::factory()->create();
        $viewer->assignRole('viewer');
        $token = JWTAuth::fromUser($viewer);

        // Viewer should not access user management
        $response = $this->getJson('/api/users', ['Authorization' => "Bearer {$token}"]);
        $this->assertEquals(403, $response->getStatusCode());

        // Viewer should access dashboard
        $response = $this->getJson('/api/dashboard/stats', ['Authorization' => "Bearer {$token}"]);
        $this->assertNotEquals(403, $response->getStatusCode());
    }

    public function test_super_admin_has_full_access(): void
    {
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('super_admin');
        $token = JWTAuth::fromUser($superAdmin);

        // Super admin should access all protected routes
        $response = $this->getJson('/api/users', ['Authorization' => "Bearer {$token}"]);
        $this->assertNotEquals(403, $response->getStatusCode());

        $response = $this->getJson('/api/settings', ['Authorization' => "Bearer {$token}"]);
        $this->assertNotEquals(403, $response->getStatusCode());
    }

    public function test_editor_cannot_access_user_management(): void
    {
        $editor = User::factory()->create();
        $editor->assignRole('editor');
        $token = JWTAuth::fromUser($editor);

        // Editor should not access user management
        $response = $this->getJson('/api/users', ['Authorization' => "Bearer {$token}"]);
        $this->assertEquals(403, $response->getStatusCode());

        // Editor should access content management
        $response = $this->getJson('/api/pages', ['Authorization' => "Bearer {$token}"]);
        $this->assertNotEquals(403, $response->getStatusCode());
    }
}