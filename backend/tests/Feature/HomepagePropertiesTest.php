<?php

namespace Tests\Feature;

use App\Models\HomepageConfig;
use App\Models\Media;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * Property-based tests for Homepage Manager functionality
 * 
 * **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.7**
 */
class HomepagePropertiesTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $editor;
    protected string $adminToken;
    protected string $editorToken;

    public function setUp(): void
    {
        parent::setUp();

        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);

        $this->admin = User::factory()->create();
        $this->admin->assignRole('admin');
        $this->adminToken = JWTAuth::fromUser($this->admin);

        $this->editor = User::factory()->create();
        $this->editor->assignRole('editor');
        $this->editorToken = JWTAuth::fromUser($this->editor);
    }

    /**
     * Property: Homepage configuration follows single-row pattern
     * 
     * For any number of update operations, there should always be exactly one
     * homepage configuration record in the database.
     * 
     * **Validates: Requirements 5.1**
     */
    public function test_property_single_row_config_pattern()
    {
        // Initial state - no config
        $this->assertCount(0, HomepageConfig::all());

        // First update should create one row
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
             ->putJson('/api/homepage', ['hero_title' => 'First Update']);
        
        $this->assertCount(1, HomepageConfig::all());
        $firstId = HomepageConfig::first()->id;

        // Multiple subsequent updates should modify same row
        for ($i = 1; $i <= 5; $i++) {
            $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                 ->putJson('/api/homepage', ['hero_title' => "Update {$i}"]);
            
            $this->assertCount(1, HomepageConfig::all());
            $this->assertEquals($firstId, HomepageConfig::first()->id);
        }
    }

    /**
     * Property: Hero section fields are properly stored and retrieved
     * 
     * For any valid hero section configuration, saving and retrieving
     * should return the same values.
     * 
     * **Validates: Requirements 5.2**
     */
    public function test_property_hero_section_persistence()
    {
        $media = Media::factory()->image()->create();
        
        $heroConfigs = [
            [
                'hero_title' => 'Welcome to Our Website',
                'hero_subtitle' => 'Discover amazing content and services',
                'hero_cta_label' => 'Get Started',
                'hero_cta_url' => '/contact',
                'hero_bg_image_id' => $media->id,
            ],
            [
                'hero_title' => 'New Homepage Title',
                'hero_subtitle' => null,
                'hero_cta_label' => 'Learn More',
                'hero_cta_url' => '/about',
                'hero_bg_image_id' => null,
            ],
            [
                'hero_title' => null,
                'hero_subtitle' => 'Just a subtitle',
                'hero_cta_label' => null,
                'hero_cta_url' => 'https://external-site.com',
                'hero_bg_image_id' => $media->id,
            ],
        ];

        foreach ($heroConfigs as $config) {
            // Save configuration
            $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                             ->putJson('/api/homepage', $config);
            
            $response->assertStatus(200);

            // Retrieve and verify
            $getResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                                ->getJson('/api/homepage');
            
            $getResponse->assertStatus(200);
            $data = $getResponse->json('data');

            foreach ($config as $field => $value) {
                $this->assertEquals($value, $data[$field], 
                    "Field {$field} should match saved value");
            }
        }
    }

    /**
     * Property: Feature blocks can be individually enabled/disabled
     * 
     * For any combination of feature block enabled states, the saved
     * configuration should reflect exactly those states.
     * 
     * **Validates: Requirements 5.3, 5.5**
     */
    public function test_property_feature_blocks_toggle()
    {
        $media = Media::factory()->image()->create();

        $featureConfigs = [
            // All enabled
            [
                'feature_block_1_enabled' => true,
                'feature_block_2_enabled' => true,
                'feature_block_3_enabled' => true,
            ],
            // All disabled
            [
                'feature_block_1_enabled' => false,
                'feature_block_2_enabled' => false,
                'feature_block_3_enabled' => false,
            ],
            // Mixed states
            [
                'feature_block_1_enabled' => true,
                'feature_block_2_enabled' => false,
                'feature_block_3_enabled' => true,
            ],
            [
                'feature_block_1_enabled' => false,
                'feature_block_2_enabled' => true,
                'feature_block_3_enabled' => false,
            ],
        ];

        foreach ($featureConfigs as $config) {
            $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                             ->putJson('/api/homepage', $config);
            
            $response->assertStatus(200);
            $data = $response->json('data');

            $this->assertEquals($config['feature_block_1_enabled'], 
                $data['feature_block_1_enabled']);
            $this->assertEquals($config['feature_block_2_enabled'], 
                $data['feature_block_2_enabled']);
            $this->assertEquals($config['feature_block_3_enabled'], 
                $data['feature_block_3_enabled']);
        }
    }

    /**
     * Property: Feature block content is properly stored
     * 
     * For any valid feature block content (icon, title, description),
     * the saved configuration should preserve all values exactly.
     * 
     * **Validates: Requirements 5.3**
     */
    public function test_property_feature_blocks_content_persistence()
    {
        $media = Media::factory()->image()->create();
        
        $fullFeatureConfig = [
            'feature_block_1_enabled' => true,
            'feature_block_1_icon_id' => $media->id,
            'feature_block_1_title' => 'Fast Performance',
            'feature_block_1_desc' => 'Lightning fast loading times with optimized code',
            
            'feature_block_2_enabled' => true,
            'feature_block_2_icon_id' => $media->id,
            'feature_block_2_title' => 'Secure & Reliable',
            'feature_block_2_desc' => 'Top-notch security with 99.9% uptime guarantee',
            
            'feature_block_3_enabled' => true,
            'feature_block_3_icon_id' => null,
            'feature_block_3_title' => 'Easy to Use',
            'feature_block_3_desc' => 'Intuitive interface designed for everyone',
        ];

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                         ->putJson('/api/homepage', $fullFeatureConfig);
        
        $response->assertStatus(200);

        $getResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                           ->getJson('/api/homepage');
        
        $data = $getResponse->json('data');

        // Verify all feature block fields
        for ($i = 1; $i <= 3; $i++) {
            $this->assertEquals($fullFeatureConfig["feature_block_{$i}_enabled"], 
                $data["feature_block_{$i}_enabled"]);
            $this->assertEquals($fullFeatureConfig["feature_block_{$i}_icon_id"], 
                $data["feature_block_{$i}_icon_id"]);
            $this->assertEquals($fullFeatureConfig["feature_block_{$i}_title"], 
                $data["feature_block_{$i}_title"]);
            $this->assertEquals($fullFeatureConfig["feature_block_{$i}_desc"], 
                $data["feature_block_{$i}_desc"]);
        }
    }

    /**
     * Property: Builder layout JSON is properly stored and retrieved
     * 
     * For any valid page builder layout, saving and retrieving should
     * return the exact same structure.
     * 
     * **Validates: Requirements 5.7**
     */
    public function test_property_builder_layout_persistence()
    {
        $builderLayouts = [
            // Simple layout
            [
                'version' => 1,
                'blocks' => [
                    [
                        'id' => 'hero-1',
                        'type' => 'hero',
                        'props' => [
                            'title' => 'Hero Title',
                            'subtitle' => 'Hero Subtitle',
                            'padding' => 'large'
                        ]
                    ]
                ]
            ],
            // Complex layout
            [
                'version' => 1,
                'blocks' => [
                    [
                        'id' => 'hero-1',
                        'type' => 'hero',
                        'props' => [
                            'title' => 'Welcome',
                            'subtitle' => 'To our website',
                            'cta_label' => 'Get Started',
                            'cta_url' => '/contact',
                            'padding' => 'medium'
                        ]
                    ],
                    [
                        'id' => 'text-1',
                        'type' => 'text',
                        'props' => [
                            'content' => '<p>This is <strong>rich text</strong> content.</p>',
                            'padding' => 'small'
                        ]
                    ],
                    [
                        'id' => 'spacer-1',
                        'type' => 'spacer',
                        'props' => [
                            'size' => 'lg'
                        ]
                    ]
                ]
            ]
        ];

        foreach ($builderLayouts as $layout) {
            $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                             ->putJson('/api/homepage', ['builder_layout' => $layout]);
            
            $response->assertStatus(200);

            $getResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                                ->getJson('/api/homepage');
            
            $data = $getResponse->json('data');

            $this->assertEquals($layout, $data['builder_layout'], 
                'Builder layout should be saved and retrieved exactly as provided');
        }
    }

    /**
     * Property: Public endpoint reflects current configuration
     * 
     * Any configuration saved via admin endpoint should be immediately
     * available through the public endpoint.
     * 
     * **Validates: Requirements 5.4**
     */
    public function test_property_public_endpoint_reflects_admin_changes()
    {
        $configs = [
            [
                'hero_title' => 'Public Title 1',
                'hero_subtitle' => 'Public Subtitle 1',
                'feature_block_1_enabled' => true,
                'feature_block_1_title' => 'Feature 1',
            ],
            [
                'hero_title' => 'Updated Public Title',
                'hero_subtitle' => null,
                'feature_block_1_enabled' => false,
                'feature_block_2_enabled' => true,
                'feature_block_2_title' => 'New Feature',
            ],
        ];

        foreach ($configs as $config) {
            // Update via admin endpoint
            $adminResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                                  ->putJson('/api/homepage', $config);
            
            $adminResponse->assertStatus(200);

            // Check public endpoint immediately reflects changes
            $publicResponse = $this->getJson('/api/public/homepage');
            
            $publicResponse->assertStatus(200);
            $publicData = $publicResponse->json('data');

            foreach ($config as $field => $value) {
                $this->assertEquals($value, $publicData[$field], 
                    "Public endpoint should immediately reflect admin changes for field {$field}");
            }
        }
    }

    /**
     * Property: Access control is properly enforced
     * 
     * Only users with admin+ roles should be able to access admin endpoints.
     * Public endpoint should be accessible to everyone.
     * 
     * **Validates: Requirements 5.1 (access control)**
     */
    public function test_property_access_control_enforcement()
    {
        // Admin can access both endpoints
        $adminGetResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                                 ->getJson('/api/homepage');
        $adminGetResponse->assertStatus(200);

        $adminUpdateResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                                    ->putJson('/api/homepage', ['hero_title' => 'Admin Title']);
        $adminUpdateResponse->assertStatus(200);

        // Editor cannot access homepage endpoints (requires admin+ role)
        $editorGetResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
                                  ->getJson('/api/homepage');
        $editorGetResponse->assertStatus(403);

        $editorUpdateResponse = $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
                                     ->putJson('/api/homepage', ['hero_title' => 'Editor Title']);
        $editorUpdateResponse->assertStatus(403);

        // Unauthenticated cannot access admin endpoints
        $unauthGetResponse = $this->getJson('/api/homepage');
        $unauthGetResponse->assertStatus(401);

        $unauthUpdateResponse = $this->putJson('/api/homepage', ['hero_title' => 'Unauth Title']);
        $unauthUpdateResponse->assertStatus(401);

        // Public endpoint accessible without authentication
        $publicResponse = $this->getJson('/api/public/homepage');
        $publicResponse->assertStatus(200);
    }

    /**
     * Property: Configuration validation works correctly
     * 
     * Invalid data should be rejected with proper validation errors.
     * Valid data should be accepted regardless of completeness.
     * 
     * **Validates: Requirements 5.1, 5.2, 5.3**
     */
    public function test_property_configuration_validation()
    {
        // Valid configurations should all succeed
        $validConfigs = [
            ['hero_title' => 'Valid Title'],
            ['hero_subtitle' => 'Valid Subtitle'],
            ['feature_block_1_enabled' => true],
            ['feature_block_1_enabled' => false],
            ['builder_layout' => ['version' => 1, 'blocks' => []]],
            ['builder_layout' => null],
            [], // Empty update should be valid
        ];

        foreach ($validConfigs as $config) {
            $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                             ->putJson('/api/homepage', $config);
            
            $response->assertStatus(200, 
                'Valid config should be accepted: ' . json_encode($config));
        }

        // Invalid configurations should fail validation
        $invalidConfigs = [
            [
                'data' => ['hero_title' => str_repeat('x', 256)], // Too long
                'field' => 'hero_title'
            ],
            [
                'data' => ['hero_subtitle' => str_repeat('x', 501)], // Too long
                'field' => 'hero_subtitle'
            ],
            [
                'data' => ['hero_cta_label' => str_repeat('x', 101)], // Too long
                'field' => 'hero_cta_label'
            ],
            [
                'data' => ['feature_block_1_enabled' => 'not-boolean'], // Invalid type
                'field' => 'feature_block_1_enabled'
            ],
            [
                'data' => ['hero_bg_image_id' => 99999], // Non-existent media
                'field' => 'hero_bg_image_id'
            ],
        ];

        foreach ($invalidConfigs as $testCase) {
            $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->adminToken])
                             ->putJson('/api/homepage', $testCase['data']);
            
            $response->assertStatus(422)
                     ->assertJsonValidationErrors([$testCase['field']]);
        }
    }
}