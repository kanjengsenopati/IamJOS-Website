<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
    }

    /** @test */
    public function it_returns_dashboard_stats_for_admin_users()
    {
        // Create test data
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        // Create test pages
        Page::factory()->create(['status' => 'published']);
        Page::factory()->create(['status' => 'published']);
        Page::factory()->create(['status' => 'draft']);

        // Create test posts
        Post::factory()->create(['status' => 'published', 'type' => 'blog']);
        Post::factory()->create(['status' => 'published', 'type' => 'news']);
        Post::factory()->create(['status' => 'published', 'type' => 'event']);
        Post::factory()->create(['status' => 'draft', 'type' => 'blog']);

        // Create test media
        Media::factory()->count(5)->create();

        // Create test users
        User::factory()->count(3)->create(['is_active' => true]);
        User::factory()->create(['is_active' => false]);

        $token = auth('api')->login($admin);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'published_pages',
                    'published_posts' => [
                        'blog',
                        'news',
                        'event',
                    ],
                    'total_posts',
                    'total_media',
                    'total_users',
                    'draft_pages',
                    'draft_posts',
                ],
            ])
            ->assertJson([
                'success' => true,
                'message' => 'Dashboard statistics.',
                'data' => [
                    'published_pages' => 2,
                    'published_posts' => [
                        'blog' => 1,
                        'news' => 1,
                        'event' => 1,
                    ],
                    'total_posts' => 4,
                    'total_media' => 5,
                    'total_users' => 5, // 4 created + 1 admin = 5 total active users
                    'draft_pages' => 1,
                    'draft_posts' => 1,
                ],
            ]);
    }

    /** @test */
    public function it_allows_super_admin_to_access_dashboard_stats()
    {
        $superAdmin = User::factory()->create();
        $superAdmin->assignRole('super_admin');

        $token = auth('api')->login($superAdmin);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200);
    }

    /** @test */
    public function it_allows_editor_to_access_dashboard_stats()
    {
        $editor = User::factory()->create();
        $editor->assignRole('editor');

        $token = auth('api')->login($editor);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200);
    }

    /** @test */
    public function it_allows_viewer_to_access_dashboard_stats()
    {
        $viewer = User::factory()->create();
        $viewer->assignRole('viewer');

        $token = auth('api')->login($viewer);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200);
    }

    /** @test */
    public function it_requires_authentication_for_dashboard_stats()
    {
        $response = $this->getJson('/api/dashboard/stats');
        $response->assertStatus(401);
    }

    /** @test */
    public function it_returns_zero_counts_when_no_content_exists()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $token = auth('api')->login($admin);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Dashboard statistics.',
                'data' => [
                    'published_pages' => 0,
                    'published_posts' => [
                        'blog' => 0,
                        'news' => 0,
                        'event' => 0,
                    ],
                    'total_posts' => 0,
                    'total_media' => 0,
                    'total_users' => 1, // Only the admin user created for this test
                    'draft_pages' => 0,
                    'draft_posts' => 0,
                ],
            ]);
    }

    /** @test */
    public function it_counts_only_active_users()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        // Create active and inactive users
        User::factory()->count(3)->create(['is_active' => true]);
        User::factory()->count(2)->create(['is_active' => false]);

        $token = auth('api')->login($admin);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.total_users', 4); // 3 active + 1 admin = 4
    }

    /** @test */
    public function it_counts_published_posts_by_type_correctly()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        // Create various posts with different types and statuses
        Post::factory()->count(2)->create(['status' => 'published', 'type' => 'blog']);
        Post::factory()->count(1)->create(['status' => 'published', 'type' => 'news']);
        Post::factory()->count(3)->create(['status' => 'published', 'type' => 'event']);
        
        // These should not be counted in published_posts
        Post::factory()->count(2)->create(['status' => 'draft', 'type' => 'blog']);
        Post::factory()->count(1)->create(['status' => 'draft', 'type' => 'news']);

        $token = auth('api')->login($admin);

        $response = $this->getJson('/api/dashboard/stats', [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.published_posts.blog', 2)
            ->assertJsonPath('data.published_posts.news', 1)
            ->assertJsonPath('data.published_posts.event', 3)
            ->assertJsonPath('data.total_posts', 9) // All posts regardless of status
            ->assertJsonPath('data.draft_posts', 3); // Only draft posts
    }
}