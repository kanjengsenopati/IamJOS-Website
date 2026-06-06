<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Integration test to verify the complete dashboard stats implementation
 * meets the requirements for task 3.2.
 */
class DashboardStatsIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
    }

    /** @test */
    public function dashboard_stats_endpoint_meets_task_3_2_requirements()
    {
        // Create authenticated user with admin role
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $token = auth('api')->login($admin);

        // Create test data matching the exact requirements
        // Published pages
        Page::factory()->count(5)->create(['status' => 'published']);
        Page::factory()->count(2)->create(['status' => 'draft']);

        // Published posts per type (blog/news/events)
        Post::factory()->count(3)->create(['status' => 'published', 'type' => 'blog']);
        Post::factory()->count(2)->create(['status' => 'published', 'type' => 'news']);
        Post::factory()->count(4)->create(['status' => 'published', 'type' => 'event']);
        Post::factory()->count(1)->create(['status' => 'draft', 'type' => 'blog']);

        // Total media files
        Media::factory()->count(8)->create();

        // Registered users (active)
        User::factory()->count(6)->create(['is_active' => true]);
        User::factory()->count(1)->create(['is_active' => false]); // Should not be counted

        // Make request to the endpoint
        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        // Verify the response structure and data
        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'published_pages',      // Required: published pages count
                    'published_posts' => [  // Required: posts per type
                        'blog',
                        'news', 
                        'event'
                    ],
                    'total_media',          // Required: total media files
                    'total_users',          // Required: registered users
                ]
            ])
            ->assertJson([
                'success' => true,
                'data' => [
                    'published_pages' => 5,
                    'published_posts' => [
                        'blog' => 3,
                        'news' => 2,
                        'event' => 4,
                    ],
                    'total_media' => 8,
                    'total_users' => 7, // 6 created + 1 admin = 7 active users
                ]
            ]);
    }

    /** @test */
    public function dashboard_stats_requires_proper_authentication_and_permissions()
    {
        // Test unauthenticated access
        $response = $this->getJson('/api/dashboard/stats');
        $response->assertStatus(401);

        // Test all allowed roles can access (admin+ access requirement)
        $roles = ['super_admin', 'admin', 'editor', 'viewer'];
        
        foreach ($roles as $roleName) {
            $user = User::factory()->create();
            $user->assignRole($roleName);
            $token = auth('api')->login($user);

            $response = $this->getJson('/api/dashboard/stats', [
                'Authorization' => 'Bearer ' . $token,
            ]);

            $response->assertStatus(200);
            $this->assertTrue($response->json('success'));
        }
    }
}