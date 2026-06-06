<?php

namespace Tests\Unit;

use App\Models\Page;
use App\Models\User;
use App\Services\PageService;
use App\Services\SlugGeneratorService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Unit tests for PageService.
 * Tests business logic for page management operations.
 */
class PageServiceTest extends TestCase
{
    use RefreshDatabase;

    private PageService $pageService;
    private SlugGeneratorService $slugGenerator;
    private User $testUser;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
        
        $this->slugGenerator = new SlugGeneratorService();
        $this->pageService = new PageService($this->slugGenerator);
        
        $this->testUser = User::factory()->create();
        $this->testUser->assignRole('editor');
    }

    /** @test */
    public function create_generates_slug_when_not_provided()
    {
        $pageData = [
            'title' => 'Test Page Title',
            'content' => '<p>Test content</p>',
            'status' => 'draft',
        ];

        $page = $this->pageService->create($pageData, $this->testUser->id);

        $this->assertInstanceOf(Page::class, $page);
        $this->assertEquals('Test Page Title', $page->title);
        $this->assertEquals('test-page-title', $page->slug);
        $this->assertEquals('<p>Test content</p>', $page->content);
        $this->assertEquals('draft', $page->status);
        $this->assertEquals($this->testUser->id, $page->author_id);
        $this->assertNull($page->published_at);
    }

    /** @test */
    public function create_uses_provided_slug()
    {
        $pageData = [
            'title' => 'Test Page Title',
            'slug' => 'custom-slug',
            'content' => '<p>Test content</p>',
        ];

        $page = $this->pageService->create($pageData, $this->testUser->id);

        $this->assertEquals('custom-slug', $page->slug);
    }

    /** @test */
    public function create_handles_builder_layout()
    {
        $builderLayout = [
            'version' => 1,
            'blocks' => [
                [
                    'id' => 'block-1',
                    'type' => 'hero',
                    'props' => [
                        'title' => 'Hero Title',
                        'padding' => 'large',
                    ],
                ],
            ],
        ];

        $pageData = [
            'title' => 'Builder Page',
            'builder_layout' => $builderLayout,
        ];

        $page = $this->pageService->create($pageData, $this->testUser->id);

        $this->assertEquals($builderLayout, $page->builder_layout);
    }

    /** @test */
    public function create_handles_seo_metadata()
    {
        $pageData = [
            'title' => 'SEO Test Page',
            'meta_title' => 'Custom Meta Title',
            'meta_description' => 'Custom meta description for SEO',
        ];

        $page = $this->pageService->create($pageData, $this->testUser->id);

        $this->assertEquals('Custom Meta Title', $page->meta_title);
        $this->assertEquals('Custom meta description for SEO', $page->meta_description);
    }

    /** @test */
    public function update_modifies_existing_page()
    {
        $page = Page::factory()->create([
            'title' => 'Original Title',
            'slug' => 'original-slug',
            'content' => '<p>Original content</p>',
            'author_id' => $this->testUser->id,
        ]);

        $updateData = [
            'title' => 'Updated Title',
            'content' => '<p>Updated content</p>',
            'meta_title' => 'Updated Meta Title',
        ];

        $updatedPage = $this->pageService->update($page, $updateData);

        $this->assertEquals('Updated Title', $updatedPage->title);
        $this->assertEquals('<p>Updated content</p>', $updatedPage->content);
        $this->assertEquals('Updated Meta Title', $updatedPage->meta_title);
        $this->assertEquals('original-slug', $updatedPage->slug); // Slug should remain unchanged
    }

    /** @test */
    public function update_regenerates_slug_when_title_changes_and_no_explicit_slug()
    {
        $page = Page::factory()->create([
            'title' => 'Original Title',
            'slug' => 'original-title',
            'author_id' => $this->testUser->id,
        ]);

        $updateData = [
            'title' => 'Completely New Title',
        ];

        $updatedPage = $this->pageService->update($page, $updateData);

        $this->assertEquals('Completely New Title', $updatedPage->title);
        $this->assertEquals('completely-new-title', $updatedPage->slug);
    }

    /** @test */
    public function update_respects_explicit_slug_even_when_title_changes()
    {
        $page = Page::factory()->create([
            'title' => 'Original Title',
            'slug' => 'original-slug',
            'author_id' => $this->testUser->id,
        ]);

        $updateData = [
            'title' => 'New Title',
            'slug' => 'custom-new-slug',
        ];

        $updatedPage = $this->pageService->update($page, $updateData);

        $this->assertEquals('New Title', $updatedPage->title);
        $this->assertEquals('custom-new-slug', $updatedPage->slug);
    }

    /** @test */
    public function update_handles_builder_layout_changes()
    {
        $originalLayout = [
            'version' => 1,
            'blocks' => [
                ['id' => 'block-1', 'type' => 'text', 'props' => ['content' => 'Original']],
            ],
        ];

        $page = Page::factory()->create([
            'builder_layout' => $originalLayout,
            'author_id' => $this->testUser->id,
        ]);

        $newLayout = [
            'version' => 1,
            'blocks' => [
                ['id' => 'block-1', 'type' => 'text', 'props' => ['content' => 'Updated']],
                ['id' => 'block-2', 'type' => 'hero', 'props' => ['title' => 'New Hero']],
            ],
        ];

        $updateData = ['builder_layout' => $newLayout];
        $updatedPage = $this->pageService->update($page, $updateData);

        $this->assertEquals($newLayout, $updatedPage->builder_layout);
    }

    /** @test */
    public function delete_removes_page()
    {
        $page = Page::factory()->create(['author_id' => $this->testUser->id]);
        $pageId = $page->id;

        $this->pageService->delete($page);

        $this->assertDatabaseMissing('pages', ['id' => $pageId]);
    }

    /** @test */
    public function publish_sets_status_and_timestamp()
    {
        $page = Page::factory()->create([
            'status' => 'draft',
            'published_at' => null,
            'author_id' => $this->testUser->id,
        ]);

        $publishedPage = $this->pageService->publish($page);

        $this->assertEquals('published', $publishedPage->status);
        $this->assertNotNull($publishedPage->published_at);
        $this->assertInstanceOf(\Carbon\Carbon::class, $publishedPage->published_at);
    }

    /** @test */
    public function publish_updates_existing_published_timestamp()
    {
        $oldTimestamp = now()->subWeek();
        $page = Page::factory()->create([
            'status' => 'draft',
            'published_at' => $oldTimestamp,
            'author_id' => $this->testUser->id,
        ]);

        $publishedPage = $this->pageService->publish($page);

        $this->assertEquals('published', $publishedPage->status);
        $this->assertNotEquals($oldTimestamp->format('Y-m-d H:i:s'), 
            $publishedPage->published_at->format('Y-m-d H:i:s'));
    }

    /** @test */
    public function unpublish_reverts_to_draft_and_clears_timestamp()
    {
        $page = Page::factory()->create([
            'status' => 'published',
            'published_at' => now(),
            'author_id' => $this->testUser->id,
        ]);

        $unpublishedPage = $this->pageService->unpublish($page);

        $this->assertEquals('draft', $unpublishedPage->status);
        $this->assertNull($unpublishedPage->published_at);
    }

    /** @test */
    public function save_builder_layout_updates_layout_field()
    {
        $page = Page::factory()->create([
            'builder_layout' => null,
            'author_id' => $this->testUser->id,
        ]);

        $newLayout = [
            'version' => 1,
            'blocks' => [
                [
                    'id' => 'new-block',
                    'type' => 'hero',
                    'props' => [
                        'title' => 'New Hero Block',
                        'subtitle' => 'Added via saveBuilderLayout',
                    ],
                ],
            ],
        ];

        $updatedPage = $this->pageService->saveBuilderLayout($page, $newLayout);

        $this->assertEquals($newLayout, $updatedPage->builder_layout);
    }

    /** @test */
    public function save_builder_layout_replaces_existing_layout()
    {
        $originalLayout = [
            'version' => 1,
            'blocks' => [
                ['id' => 'old-block', 'type' => 'text', 'props' => ['content' => 'Old content']],
            ],
        ];

        $page = Page::factory()->create([
            'builder_layout' => $originalLayout,
            'author_id' => $this->testUser->id,
        ]);

        $newLayout = [
            'version' => 1,
            'blocks' => [
                ['id' => 'new-block-1', 'type' => 'hero', 'props' => ['title' => 'Hero']],
                ['id' => 'new-block-2', 'type' => 'text', 'props' => ['content' => 'New content']],
            ],
        ];

        $updatedPage = $this->pageService->saveBuilderLayout($page, $newLayout);

        $this->assertEquals($newLayout, $updatedPage->builder_layout);
        $this->assertNotEquals($originalLayout, $updatedPage->builder_layout);
    }

    /** @test */
    public function save_builder_layout_handles_empty_blocks_array()
    {
        $page = Page::factory()->create([
            'builder_layout' => [
                'version' => 1,
                'blocks' => [
                    ['id' => 'block-1', 'type' => 'text', 'props' => ['content' => 'Content']],
                ],
            ],
            'author_id' => $this->testUser->id,
        ]);

        $emptyLayout = [
            'version' => 1,
            'blocks' => [],
        ];

        $updatedPage = $this->pageService->saveBuilderLayout($page, $emptyLayout);

        $this->assertEquals($emptyLayout, $updatedPage->builder_layout);
    }

    /** @test */
    public function service_methods_return_fresh_models()
    {
        // Test that all methods return fresh model instances (not cached)
        
        $page = Page::factory()->create(['author_id' => $this->testUser->id]);
        
        // Test update returns fresh model
        $updatedPage = $this->pageService->update($page, ['title' => 'Fresh Title']);
        $this->assertEquals('Fresh Title', $updatedPage->title);
        $this->assertNotSame($page, $updatedPage); // Different instance
        
        // Test publish returns fresh model
        $publishedPage = $this->pageService->publish($updatedPage);
        $this->assertEquals('published', $publishedPage->status);
        
        // Test unpublish returns fresh model
        $unpublishedPage = $this->pageService->unpublish($publishedPage);
        $this->assertEquals('draft', $unpublishedPage->status);
        
        // Test saveBuilderLayout returns fresh model
        $layoutPage = $this->pageService->saveBuilderLayout($unpublishedPage, ['version' => 1, 'blocks' => []]);
        $this->assertEquals(['version' => 1, 'blocks' => []], $layoutPage->builder_layout);
    }

    /** @test */
    public function create_with_published_status_does_not_set_published_at()
    {
        // When creating with published status, published_at should not be automatically set
        // This should only be set via the publish() method
        
        $pageData = [
            'title' => 'Published Page',
            'status' => 'published',
        ];

        $page = $this->pageService->create($pageData, $this->testUser->id);

        $this->assertEquals('published', $page->status);
        $this->assertNull($page->published_at); // Should be null until explicitly published
    }

    /** @test */
    public function update_with_only_partial_data()
    {
        $page = Page::factory()->create([
            'title' => 'Original Title',
            'content' => '<p>Original content</p>',
            'meta_title' => 'Original Meta',
            'meta_description' => 'Original description',
            'status' => 'draft',
            'author_id' => $this->testUser->id,
        ]);

        // Update only one field
        $updatedPage = $this->pageService->update($page, ['meta_title' => 'Only Meta Changed']);

        $this->assertEquals('Original Title', $updatedPage->title); // Unchanged
        $this->assertEquals('<p>Original content</p>', $updatedPage->content); // Unchanged
        $this->assertEquals('Only Meta Changed', $updatedPage->meta_title); // Changed
        $this->assertEquals('Original description', $updatedPage->meta_description); // Unchanged
        $this->assertEquals('draft', $updatedPage->status); // Unchanged
    }
}