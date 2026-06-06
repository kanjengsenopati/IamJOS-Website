<?php

namespace Tests\Unit;

use App\Models\HomepageConfig;
use App\Services\HomepageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomepageServiceTest extends TestCase
{
    use RefreshDatabase;

    protected HomepageService $homepageService;

    public function setUp(): void
    {
        parent::setUp();
        $this->homepageService = new HomepageService();
    }

    public function test_get_config_returns_existing_config_when_exists()
    {
        // Create a config first
        $config = HomepageConfig::create([
            'hero_title' => 'Test Title',
            'hero_subtitle' => 'Test Subtitle',
            'updated_at' => now(),
        ]);

        $result = $this->homepageService->getConfig();

        $this->assertInstanceOf(HomepageConfig::class, $result);
        $this->assertEquals($config->id, $result->id);
        $this->assertEquals('Test Title', $result->hero_title);
        $this->assertEquals('Test Subtitle', $result->hero_subtitle);
    }

    public function test_get_config_creates_default_when_none_exists()
    {
        // Ensure no config exists
        HomepageConfig::truncate();

        $result = $this->homepageService->getConfig();

        $this->assertInstanceOf(HomepageConfig::class, $result);
        $this->assertNotNull($result->id);
        $this->assertNotNull($result->updated_at);

        // Should have one row in database
        $this->assertCount(1, HomepageConfig::all());
    }

    public function test_update_modifies_existing_config()
    {
        // Create initial config
        $config = HomepageConfig::create([
            'hero_title' => 'Original Title',
            'updated_at' => now()->subHour(),
        ]);

        $updateData = [
            'hero_title' => 'Updated Title',
            'hero_subtitle' => 'New Subtitle',
            'feature_block_1_enabled' => true,
            'feature_block_1_title' => 'Feature 1',
        ];

        $result = $this->homepageService->update($updateData);

        $this->assertInstanceOf(HomepageConfig::class, $result);
        $this->assertEquals($config->id, $result->id); // Same row
        $this->assertEquals('Updated Title', $result->hero_title);
        $this->assertEquals('New Subtitle', $result->hero_subtitle);
        $this->assertTrue($result->feature_block_1_enabled);
        $this->assertEquals('Feature 1', $result->feature_block_1_title);

        // Should still be only one row
        $this->assertCount(1, HomepageConfig::all());
    }

    public function test_update_creates_config_when_none_exists()
    {
        // Ensure no config exists
        HomepageConfig::truncate();

        $updateData = [
            'hero_title' => 'New Title',
            'hero_subtitle' => 'New Subtitle',
        ];

        $result = $this->homepageService->update($updateData);

        $this->assertInstanceOf(HomepageConfig::class, $result);
        $this->assertEquals('New Title', $result->hero_title);
        $this->assertEquals('New Subtitle', $result->hero_subtitle);
        $this->assertNotNull($result->updated_at);

        // Should have one row in database
        $this->assertCount(1, HomepageConfig::all());
    }

    public function test_update_sets_updated_at_timestamp()
    {
        $originalTime = now()->subHour();

        // Create config with old timestamp
        HomepageConfig::create([
            'hero_title' => 'Original',
            'updated_at' => $originalTime,
        ]);

        $updateData = [
            'hero_title' => 'Updated'
        ];

        $result = $this->homepageService->update($updateData);

        // updated_at should be newer than original
        $this->assertGreaterThan($originalTime, $result->updated_at);
    }

    public function test_update_handles_builder_layout()
    {
        $builderLayout = [
            'version' => 1,
            'blocks' => [
                [
                    'id' => 'block-1',
                    'type' => 'hero',
                    'props' => [
                        'title' => 'Hero Block',
                        'subtitle' => 'Test subtitle',
                        'padding' => 'large'
                    ]
                ],
                [
                    'id' => 'block-2',
                    'type' => 'text',
                    'props' => [
                        'content' => '<p>Test content</p>',
                        'padding' => 'medium'
                    ]
                ]
            ]
        ];

        $updateData = [
            'builder_layout' => $builderLayout
        ];

        $result = $this->homepageService->update($updateData);

        $this->assertIsArray($result->builder_layout);
        $this->assertEquals(1, $result->builder_layout['version']);
        $this->assertCount(2, $result->builder_layout['blocks']);
        $this->assertEquals('hero', $result->builder_layout['blocks'][0]['type']);
        $this->assertEquals('text', $result->builder_layout['blocks'][1]['type']);
    }

    public function test_update_handles_feature_blocks()
    {
        $updateData = [
            'feature_block_1_enabled' => true,
            'feature_block_1_title' => 'Fast Performance',
            'feature_block_1_desc' => 'Lightning fast loading times',
            'feature_block_2_enabled' => true,
            'feature_block_2_title' => 'Secure',
            'feature_block_2_desc' => 'Top-notch security features',
            'feature_block_3_enabled' => false,
        ];

        $result = $this->homepageService->update($updateData);

        $this->assertTrue($result->feature_block_1_enabled);
        $this->assertEquals('Fast Performance', $result->feature_block_1_title);
        $this->assertEquals('Lightning fast loading times', $result->feature_block_1_desc);
        $this->assertTrue($result->feature_block_2_enabled);
        $this->assertEquals('Secure', $result->feature_block_2_title);
        $this->assertEquals('Top-notch security features', $result->feature_block_2_desc);
        $this->assertFalse($result->feature_block_3_enabled);
    }

    public function test_update_handles_partial_data()
    {
        // Create config with some data
        HomepageConfig::create([
            'hero_title' => 'Original Title',
            'hero_subtitle' => 'Original Subtitle',
            'feature_block_1_enabled' => true,
            'updated_at' => now(),
        ]);

        // Update only one field
        $updateData = [
            'hero_title' => 'Updated Title'
        ];

        $result = $this->homepageService->update($updateData);

        // Updated field should be changed
        $this->assertEquals('Updated Title', $result->hero_title);
        // Other fields should remain unchanged
        $this->assertEquals('Original Subtitle', $result->hero_subtitle);
        $this->assertTrue($result->feature_block_1_enabled);
    }
}