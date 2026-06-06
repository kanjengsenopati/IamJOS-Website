<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Property-based tests for Page functionality.
 * 
 * These tests validate the correctness properties defined in the design document.
 */
class PagePropertiesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
    }

    /**
     * Property 7: Published Pages Accessible, Draft Pages Not
     * 
     * **Validates: Requirements 4.7, 4.8**
     * 
     * For any page, if its status is `published` then the public endpoint 
     * for that slug SHALL return 200 with the page content. If its status 
     * is `draft`, the public endpoint SHALL return 404.
     * 
     * @test
     */
    public function property_published_pages_accessible_draft_pages_not()
    {
        $user = User::factory()->create();
        $user->assignRole('editor');

        // Test various page scenarios
        $testCases = [
            // Published pages with different content types
            [
                'title' => 'Simple Published Page',
                'slug' => 'simple-published',
                'content' => '<p>Simple content</p>',
                'status' => 'published',
                'published_at' => now()->subHour(),
                'should_be_accessible' => true,
            ],
            [
                'title' => 'Complex Published Page',
                'slug' => 'complex-published',
                'content' => '<div><h1>Complex</h1><p>With <strong>formatting</strong></p></div>',
                'builder_layout' => [
                    'version' => 1,
                    'blocks' => [
                        [
                            'id' => 'block-1',
                            'type' => 'hero',
                            'props' => ['title' => 'Hero Title', 'padding' => 'large'],
                        ],
                    ],
                ],
                'status' => 'published',
                'published_at' => now()->subMinute(),
                'should_be_accessible' => true,
            ],
            [
                'title' => 'Unicode Published Page',
                'slug' => 'unicode-published',
                'content' => '<p>Content with üñīçødē characters 中文</p>',
                'status' => 'published',
                'published_at' => now()->subDay(),
                'should_be_accessible' => true,
            ],
            // Draft pages should NOT be accessible
            [
                'title' => 'Draft Page',
                'slug' => 'draft-page',
                'content' => '<p>Draft content</p>',
                'status' => 'draft',
                'published_at' => null,
                'should_be_accessible' => false,
            ],
            [
                'title' => 'Draft with Past Date',
                'slug' => 'draft-with-past-date',
                'content' => '<p>Draft with past date</p>',
                'status' => 'draft',
                'published_at' => now()->subWeek(), // Has date but is still draft
                'should_be_accessible' => false,
            ],
            // Published page with future date should not be accessible yet
            [
                'title' => 'Future Published Page',
                'slug' => 'future-published',
                'content' => '<p>Future content</p>',
                'status' => 'published',
                'published_at' => now()->addHour(), // Future date
                'should_be_accessible' => false,
            ],
        ];

        foreach ($testCases as $testCase) {
            // Create the page
            $page = Page::create(array_merge($testCase, [
                'author_id' => $user->id,
            ]));

            // Test public access
            $response = $this->getJson("/api/public/pages/{$testCase['slug']}");

            if ($testCase['should_be_accessible']) {
                $response->assertStatus(200);
                $responseData = $response->json('data');
                
                // Verify correct data is returned
                $this->assertEquals($page->id, $responseData['id']);
                $this->assertEquals($testCase['slug'], $responseData['slug']);
                $this->assertEquals($testCase['status'], $responseData['status']);
                $this->assertArrayHasKey('content', $responseData);
                
                // If builder_layout exists, verify it's returned
                if (isset($testCase['builder_layout'])) {
                    $this->assertEquals($testCase['builder_layout'], $responseData['builder_layout']);
                }
            } else {
                $response->assertStatus(404);
                $this->assertFalse($response->json('success'));
            }

            // Clean up for next iteration
            $page->delete();
        }
    }

    /**
     * Property 8: Slug Uniqueness and Format
     * 
     * **Validates: Requirements 4.2, 4.3**
     * 
     * For any auto-generated or manually entered slug, the system SHALL reject 
     * the save operation if the slug already exists for another record. Every 
     * accepted slug SHALL contain only lowercase letters, digits, and hyphens.
     * 
     * @test
     */
    public function property_slug_uniqueness_and_format()
    {
        $user = User::factory()->create();
        $user->assignRole('editor');
        $token = auth('api')->login($user);

        // Test slug format validation
        $invalidSlugs = [
            'Invalid Slug With Spaces',
            'invalid_slug_with_underscores',
            'invalid.slug.with.dots',
            'invalid@slug#with$symbols',
            'UPPERCASE-SLUG',
            'mixed-Case-Slug',
            'slug-with-üñīçødē',
            'slug with trailing space ',
            ' slug with leading space',
            'slug--with--double--hyphens',
            'slug-ending-with-hyphen-',
            '-slug-starting-with-hyphen',
        ];

        foreach ($invalidSlugs as $invalidSlug) {
            $response = $this->postJson('/api/pages', [
                'title' => 'Test Page',
                'slug' => $invalidSlug,
            ], ['Authorization' => "Bearer {$token}"]);

            $this->assertEquals(422, $response->status(),
                "Slug '{$invalidSlug}' should be rejected but wasn't");
        }

        // Test valid slug formats
        $validSlugs = [
            'simple-slug',
            'slug-with-numbers-123',
            'a',
            '123',
            'very-long-slug-with-many-words-and-numbers-123-that-should-still-be-valid',
            'slug123',
            '123slug',
        ];

        foreach ($validSlugs as $validSlug) {
            $response = $this->postJson('/api/pages', [
                'title' => "Test Page for {$validSlug}",
                'slug' => $validSlug,
            ], ['Authorization' => "Bearer {$token}"]);

            $this->assertEquals(201, $response->status(),
                "Valid slug '{$validSlug}' should be accepted but was rejected");
            
            // Clean up
            Page::where('slug', $validSlug)->delete();
        }

        // Test slug uniqueness
        $existingPage = Page::factory()->create([
            'slug' => 'existing-slug',
            'author_id' => $user->id,
        ]);

        // Attempting to create another page with the same slug should fail
        $response = $this->postJson('/api/pages', [
            'title' => 'Duplicate Slug Page',
            'slug' => 'existing-slug',
        ], ['Authorization' => "Bearer {$token}"]);

        // Should fail due to unique constraint or validation
        $this->assertContains($response->status(), [422, 400]);

        // Test auto-generation creates unique slugs
        $page1 = Page::factory()->create([
            'title' => 'Duplicate Title',
            'author_id' => $user->id,
        ]);

        $response = $this->postJson('/api/pages', [
            'title' => 'Duplicate Title', // Same title, should get different slug
        ], ['Authorization' => "Bearer {$token}"]);

        $response->assertStatus(201);
        $newSlug = $response->json('data.slug');
        $this->assertNotEquals($page1->slug, $newSlug);
        $this->assertMatchesRegularExpression('/^[a-z0-9-]+$/', $newSlug);
    }

    /**
     * Property 13: Page Builder Layout Round-Trip
     * 
     * **Validates: Requirements 8.6, 8.7**
     * 
     * For any block layout (array of blocks with type and props), saving 
     * the layout to a page and then fetching that record SHALL return an 
     * equivalent block layout — same block count, same order, same type 
     * and props for each block.
     * 
     * @test
     */
    public function property_page_builder_layout_round_trip()
    {
        $user = User::factory()->create();
        $user->assignRole('editor');
        $token = auth('api')->login($user);

        // Test various block layout configurations
        $testLayouts = [
            // Empty layout
            [
                'version' => 1,
                'blocks' => [],
            ],
            // Single block
            [
                'version' => 1,
                'blocks' => [
                    [
                        'id' => 'block-1',
                        'type' => 'text',
                        'props' => [
                            'content' => '<p>Simple text content</p>',
                            'padding' => 'medium',
                        ],
                    ],
                ],
            ],
            // Multiple blocks of different types
            [
                'version' => 1,
                'blocks' => [
                    [
                        'id' => 'hero-block',
                        'type' => 'hero',
                        'props' => [
                            'title' => 'Hero Title',
                            'subtitle' => 'Hero Subtitle',
                            'cta_label' => 'Click Me',
                            'cta_url' => 'https://example.com',
                            'bg_image_id' => null,
                            'padding' => 'large',
                        ],
                    ],
                    [
                        'id' => 'text-block',
                        'type' => 'text',
                        'props' => [
                            'content' => '<div><h2>Rich Content</h2><p>With <strong>formatting</strong> and <em>styles</em></p></div>',
                            'padding' => 'small',
                        ],
                    ],
                    [
                        'id' => 'image-block',
                        'type' => 'image',
                        'props' => [
                            'media_id' => 42,
                            'alt' => 'Test image alt text',
                            'caption' => 'Image caption with üñīçødē',
                            'padding' => 'none',
                        ],
                    ],
                    [
                        'id' => 'gallery-block',
                        'type' => 'gallery',
                        'props' => [
                            'media_ids' => [1, 2, 3, 4],
                            'columns' => 3,
                            'padding' => 'medium',
                        ],
                    ],
                    [
                        'id' => 'cta-block',
                        'type' => 'cta',
                        'props' => [
                            'label' => 'Call to Action',
                            'url' => '/contact',
                            'style' => 'primary',
                            'align' => 'center',
                            'padding' => 'large',
                        ],
                    ],
                    [
                        'id' => 'two-col-block',
                        'type' => 'two_column',
                        'props' => [
                            'left_content' => '<h3>Left Column</h3><p>Left content</p>',
                            'right_content' => '<h3>Right Column</h3><p>Right content</p>',
                            'split' => '60-40',
                            'padding' => 'medium',
                        ],
                    ],
                    [
                        'id' => 'cards-block',
                        'type' => 'cards_grid',
                        'props' => [
                            'columns' => 2,
                            'cards' => [
                                [
                                    'media_id' => 5,
                                    'title' => 'Card 1',
                                    'body' => 'Card 1 body',
                                    'cta_label' => 'Learn More',
                                    'cta_url' => '/card1',
                                ],
                                [
                                    'media_id' => null,
                                    'title' => 'Card 2',
                                    'body' => 'Card 2 body',
                                    'cta_label' => 'Read More',
                                    'cta_url' => '/card2',
                                ],
                            ],
                            'padding' => 'large',
                        ],
                    ],
                    [
                        'id' => 'video-block',
                        'type' => 'video_embed',
                        'props' => [
                            'url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                            'caption' => 'Video caption',
                            'padding' => 'medium',
                        ],
                    ],
                    [
                        'id' => 'spacer-block',
                        'type' => 'spacer',
                        'props' => [
                            'size' => 'lg',
                        ],
                    ],
                ],
            ],
            // Complex nested data structures
            [
                'version' => 1,
                'blocks' => [
                    [
                        'id' => 'complex-block',
                        'type' => 'cards_grid',
                        'props' => [
                            'columns' => 4,
                            'cards' => [
                                [
                                    'media_id' => 100,
                                    'title' => 'Title with "quotes" and \'apostrophes\'',
                                    'body' => 'Body with special chars: <>&"\'\nand newlines',
                                    'cta_label' => 'CTA with émojis 🚀',
                                    'cta_url' => 'https://example.com/path?param=value&other=123',
                                ],
                            ],
                            'padding' => 'xl',
                        ],
                    ],
                ],
            ],
        ];

        foreach ($testLayouts as $index => $originalLayout) {
            // Create page with builder layout
            $response = $this->postJson('/api/pages', [
                'title' => "Layout Test Page {$index}",
                'builder_layout' => $originalLayout,
            ], ['Authorization' => "Bearer {$token}"]);

            $response->assertStatus(201);
            $pageId = $response->json('data.id');

            // Fetch the page back
            $fetchResponse = $this->getJson("/api/pages/{$pageId}", [
                'Authorization' => "Bearer {$token}",
            ]);

            $fetchResponse->assertStatus(200);
            $retrievedLayout = $fetchResponse->json('data.builder_layout');

            // Verify exact match
            $this->assertEquals($originalLayout, $retrievedLayout,
                "Layout round-trip failed for test case {$index}");

            // Verify specific properties
            $this->assertEquals(count($originalLayout['blocks']), count($retrievedLayout['blocks']),
                "Block count mismatch for test case {$index}");

            foreach ($originalLayout['blocks'] as $blockIndex => $originalBlock) {
                $retrievedBlock = $retrievedLayout['blocks'][$blockIndex];
                
                $this->assertEquals($originalBlock['id'], $retrievedBlock['id'],
                    "Block ID mismatch at index {$blockIndex} for test case {$index}");
                
                $this->assertEquals($originalBlock['type'], $retrievedBlock['type'],
                    "Block type mismatch at index {$blockIndex} for test case {$index}");
                
                $this->assertEquals($originalBlock['props'], $retrievedBlock['props'],
                    "Block props mismatch at index {$blockIndex} for test case {$index}");
            }

            // Test updating layout
            $updatedLayout = $originalLayout;
            $updatedLayout['blocks'][] = [
                'id' => 'added-block',
                'type' => 'text',
                'props' => [
                    'content' => '<p>Added after creation</p>',
                    'padding' => 'small',
                ],
            ];

            $updateResponse = $this->putJson("/api/pages/{$pageId}", [
                'builder_layout' => $updatedLayout,
            ], ['Authorization' => "Bearer {$token}"]);

            $updateResponse->assertStatus(200);
            $this->assertEquals($updatedLayout, $updateResponse->json('data.builder_layout'));

            // Clean up
            Page::find($pageId)->delete();
        }
    }

    /**
     * Property: Page Status Transitions
     * 
     * **Validates: Requirements 4.6**
     * 
     * For any page, status transitions should maintain data integrity:
     * - Draft to Published: sets published_at timestamp
     * - Published to Draft: clears published_at timestamp
     * - Status changes should be reflected in public accessibility
     * 
     * @test
     */
    public function property_page_status_transitions()
    {
        $user = User::factory()->create();
        $user->assignRole('editor');
        $token = auth('api')->login($user);

        // Test multiple pages with different initial states
        $testCases = [
            [
                'title' => 'Draft to Published',
                'slug' => 'draft-to-published',
                'initial_status' => 'draft',
                'initial_published_at' => null,
            ],
            [
                'title' => 'Published to Draft',
                'slug' => 'published-to-draft', 
                'initial_status' => 'published',
                'initial_published_at' => now()->subDay(),
            ],
        ];

        foreach ($testCases as $testCase) {
            $page = Page::factory()->create([
                'title' => $testCase['title'],
                'slug' => $testCase['slug'],
                'status' => $testCase['initial_status'],
                'published_at' => $testCase['initial_published_at'],
                'author_id' => $user->id,
            ]);

            if ($testCase['initial_status'] === 'draft') {
                // Test draft -> published transition
                
                // Initially not accessible publicly
                $this->getJson("/api/public/pages/{$testCase['slug']}")
                    ->assertStatus(404);

                // Publish the page
                $publishResponse = $this->patchJson("/api/pages/{$page->id}/publish", [], [
                    'Authorization' => "Bearer {$token}",
                ]);

                $publishResponse->assertStatus(200);
                $publishedData = $publishResponse->json('data');
                
                // Verify status changed and timestamp set
                $this->assertEquals('published', $publishedData['status']);
                $this->assertNotNull($publishedData['published_at']);

                // Now accessible publicly
                $this->getJson("/api/public/pages/{$testCase['slug']}")
                    ->assertStatus(200);

            } else {
                // Test published -> draft transition
                
                // Initially accessible publicly
                $this->getJson("/api/public/pages/{$testCase['slug']}")
                    ->assertStatus(200);

                // Unpublish the page
                $unpublishResponse = $this->patchJson("/api/pages/{$page->id}/unpublish", [], [
                    'Authorization' => "Bearer {$token}",
                ]);

                $unpublishResponse->assertStatus(200);
                $unpublishedData = $unpublishResponse->json('data');
                
                // Verify status changed and timestamp cleared
                $this->assertEquals('draft', $unpublishedData['status']);
                $this->assertNull($unpublishedData['published_at']);

                // No longer accessible publicly
                $this->getJson("/api/public/pages/{$testCase['slug']}")
                    ->assertStatus(404);
            }

            // Test multiple transitions on the same page
            // Publish -> Unpublish -> Publish again
            $this->patchJson("/api/pages/{$page->id}/publish", [], [
                'Authorization' => "Bearer {$token}",
            ])->assertStatus(200);
            
            $this->getJson("/api/public/pages/{$testCase['slug']}")
                ->assertStatus(200);

            $this->patchJson("/api/pages/{$page->id}/unpublish", [], [
                'Authorization' => "Bearer {$token}",
            ])->assertStatus(200);

            $this->getJson("/api/public/pages/{$testCase['slug']}")
                ->assertStatus(404);

            $this->patchJson("/api/pages/{$page->id}/publish", [], [
                'Authorization' => "Bearer {$token}",
            ])->assertStatus(200);

            $this->getJson("/api/public/pages/{$testCase['slug']}")
                ->assertStatus(200);

            // Clean up
            $page->delete();
        }
    }
}