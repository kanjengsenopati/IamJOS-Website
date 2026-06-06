<?php

namespace Tests\Feature;

use App\Models\HomepageConfig;
use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class HomepageControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $superAdmin;
    protected User $admin;
    protected User $editor;
    protected User $viewer;
    protected string $superAdminToken;
    protected string $adminToken;
    protected string $editorToken;
    protected string $viewerToken;

    public function setUp(): void
    {
        parent::setUp();

        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);

        // Create users with different roles
        $this->superAdmin = User::factory()->create();
        $this->superAdmin->assignRole('super_admin');
        $this->superAdminToken = JWTAuth::fromUser($this->superAdmin);

        $this->admin = User::factory()->create();
        $this->admin->assignRole('admin');
        $this->adminToken = JWTAuth::fromUser($this->admin);

        $this->editor = User::factory()->create();
        $this->editor->assignRole('editor');
        $this->editorToken = JWTAuth::fromUser($this->editor);

        $this->viewer = User::factory()->create();
        $this->viewer->assignRole('viewer');
        $this->viewerToken = JWTAuth::fromUser($this->viewer);
    }

    public function test_get_homepage_config_as_super_admin_returns_success()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->getJson('/api/homepage');

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'hero_title',
                        'hero_subtitle',
                        'hero_cta_label',
                        'hero_cta_url',
                        'hero_bg_image_id',
                        'feature_block_1_enabled',
                        'feature_block_1_icon_id',
                        'feature_block_1_title',
                        'feature_block_1_desc',
                        'feature_block_2_enabled',
                        'feature_block_2_icon_id',
                        'feature_block_2_title',
                        'feature_block_2_desc',
                        'feature_block_3_enabled',
                        'feature_block_3_icon_id',
                        'feature_block_3_title',
                        'feature_block_3_desc',
                        'builder_layout',
                        'updated_at',
                    ]
                ]);
    }

    public function test_get_homepage_config_as_admin_returns_success()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->adminToken,
        ])->getJson('/api/homepage');

        $response->assertStatus(200);
    }

    public function test_get_homepage_config_as_editor_returns_forbidden()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->editorToken,
        ])->getJson('/api/homepage');

        $response->assertStatus(403);
    }

    public function test_get_homepage_config_as_viewer_returns_forbidden()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->viewerToken,
        ])->getJson('/api/homepage');

        $response->assertStatus(403);
    }

    public function test_get_homepage_config_without_auth_returns_unauthorized()
    {
        $response = $this->getJson('/api/homepage');

        $response->assertStatus(401);
    }

    public function test_update_homepage_config_as_super_admin_returns_success()
    {
        $media = Media::factory()->create();
        
        $data = [
            'hero_title' => 'Welcome to Our Site',
            'hero_subtitle' => 'Discover amazing content',
            'hero_cta_label' => 'Get Started',
            'hero_cta_url' => '/contact',
            'hero_bg_image_id' => $media->id,
            'feature_block_1_enabled' => true,
            'feature_block_1_icon_id' => $media->id,
            'feature_block_1_title' => 'Fast',
            'feature_block_1_desc' => 'Lightning fast performance',
            'feature_block_2_enabled' => true,
            'feature_block_2_title' => 'Secure',
            'feature_block_2_desc' => 'Top-notch security',
            'feature_block_3_enabled' => false,
            'builder_layout' => [
                'version' => 1,
                'blocks' => [
                    [
                        'id' => 'test-block-1',
                        'type' => 'hero',
                        'props' => [
                            'title' => 'Hero Block',
                            'subtitle' => 'Test subtitle',
                            'padding' => 'medium'
                        ]
                    ]
                ]
            ]
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->putJson('/api/homepage', $data);

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true,
                    'message' => 'Homepage updated.'
                ])
                ->assertJsonPath('data.hero_title', 'Welcome to Our Site')
                ->assertJsonPath('data.hero_subtitle', 'Discover amazing content')
                ->assertJsonPath('data.feature_block_1_enabled', true)
                ->assertJsonPath('data.feature_block_2_enabled', true)
                ->assertJsonPath('data.feature_block_3_enabled', false);

        // Verify data was saved to database
        $this->assertDatabaseHas('homepage_config', [
            'hero_title' => 'Welcome to Our Site',
            'hero_subtitle' => 'Discover amazing content',
            'feature_block_1_enabled' => true,
            'feature_block_2_enabled' => true,
            'feature_block_3_enabled' => false,
        ]);
    }

    public function test_update_homepage_config_as_admin_returns_success()
    {
        $data = [
            'hero_title' => 'Admin Updated Title'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->adminToken,
        ])->putJson('/api/homepage', $data);

        $response->assertStatus(200);
    }

    public function test_update_homepage_config_as_editor_returns_forbidden()
    {
        $data = [
            'hero_title' => 'Editor Title'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->editorToken,
        ])->putJson('/api/homepage', $data);

        $response->assertStatus(403);
    }

    public function test_update_homepage_config_as_viewer_returns_forbidden()
    {
        $data = [
            'hero_title' => 'Viewer Title'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->viewerToken,
        ])->putJson('/api/homepage', $data);

        $response->assertStatus(403);
    }

    public function test_update_homepage_config_without_auth_returns_unauthorized()
    {
        $data = [
            'hero_title' => 'Unauthorized Title'
        ];

        $response = $this->putJson('/api/homepage', $data);

        $response->assertStatus(401);
    }

    public function test_update_homepage_config_with_invalid_media_id_returns_validation_error()
    {
        $data = [
            'hero_bg_image_id' => 99999, // non-existent media ID
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->putJson('/api/homepage', $data);

        $response->assertStatus(422)
                ->assertJsonValidationErrors(['hero_bg_image_id']);
    }

    public function test_update_homepage_config_with_invalid_data_returns_validation_error()
    {
        $data = [
            'hero_title' => str_repeat('a', 256), // exceeds max length
            'feature_block_1_enabled' => 'not-a-boolean',
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->putJson('/api/homepage', $data);

        $response->assertStatus(422)
                ->assertJsonValidationErrors(['hero_title', 'feature_block_1_enabled']);
    }

    public function test_get_public_homepage_config_returns_success_without_auth()
    {
        // Create a homepage config first
        HomepageConfig::create([
            'hero_title' => 'Public Title',
            'hero_subtitle' => 'Public Subtitle',
            'updated_at' => now(),
        ]);

        $response = $this->getJson('/api/public/homepage');

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true
                ])
                ->assertJsonPath('data.hero_title', 'Public Title')
                ->assertJsonPath('data.hero_subtitle', 'Public Subtitle');
    }

    public function test_homepage_config_single_row_pattern()
    {
        // Create first config
        $response1 = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->putJson('/api/homepage', ['hero_title' => 'First Title']);

        $response1->assertStatus(200);
        $configId1 = $response1->json('data.id');

        // Update again - should update same row, not create new one
        $response2 = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->putJson('/api/homepage', ['hero_title' => 'Second Title']);

        $response2->assertStatus(200);
        $configId2 = $response2->json('data.id');

        // Should be the same ID (same row)
        $this->assertEquals($configId1, $configId2);

        // Should only be one row in database
        $this->assertCount(1, HomepageConfig::all());
    }

    public function test_homepage_config_creates_default_when_none_exists()
    {
        // Ensure no config exists
        HomepageConfig::truncate();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->superAdminToken,
        ])->getJson('/api/homepage');

        $response->assertStatus(200);

        // Should have created one row
        $this->assertCount(1, HomepageConfig::all());
    }
}