<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/**
 * Feature tests for PageController functionality.
 * Tests CRUD operations, publish/unpublish functionality, and permission enforcement.
 */
class PageControllerTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;
    private User $admin;
    private User $editor;
    private User $viewer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);

        // Create test users with different roles
        $this->superAdmin = User::factory()->create();
        $this->superAdmin->assignRole('super_admin');

        $this->admin = User::factory()->create();
        $this->admin->assignRole('admin');

        $this->editor = User::factory()->create();
        $this->editor->assignRole('editor');

        $this->viewer = User::factory()->create();
        $this->viewer->assignRole('viewer');
    }

    /** @test */
    public function index_returns_paginated_pages()
    {
        // Create test pages
        Page::factory()->count(20)->create(['author_id' => $this->editor->id]);

        $token = auth('api')->login($this->editor);

        $response = $this->getJson('/api/pages', [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'data' => [
                        '*' => [
                            'id',
                            'title',
                            'slug',
                            'status',
                            'meta_title',
                            'meta_description',
                            'author',
                            'published_at',
                            'created_at',
                            'updated_at',
                        ],
                    ],
                    'meta' => [
                        'current_page',
                        'last_page',
                        'per_page',
                        'total',
                    ],
                ],
            ]);

        $this->assertTrue($response->json('success'));
        $this->assertCount(15, $response->json('data.data')); // Default pagination
        $this->assertEquals(20, $response->json('data.meta.total'));
    }

    /** @test */
    public function index_filters_by_search()
    {
        Page::factory()->create(['title' => 'About Us', 'author_id' => $this->editor->id]);
        Page::factory()->create(['title' => 'Contact', 'author_id' => $this->editor->id]);
        Page::factory()->create(['title' => 'Services', 'author_id' => $this->editor->id]);

        $token = auth('api')->login($this->editor);

        $response = $this->getJson('/api/pages?search=About', [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data.data'));
        $this->assertEquals('About Us', $response->json('data.data.0.title'));
    }

    /** @test */
    public function index_filters_by_status()
    {
        Page::factory()->create(['status' => 'published', 'author_id' => $this->editor->id]);
        Page::factory()->create(['status' => 'published', 'author_id' => $this->editor->id]);
        Page::factory()->create(['status' => 'draft', 'author_id' => $this->editor->id]);

        $token = auth('api')->login($this->editor);

        $response = $this->getJson('/api/pages?status=published', [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200);
        $this->assertCount(2, $response->json('data.data'));
    }

    /** @test */
    public function store_creates_new_page_with_auto_generated_slug()
    {
        $token = auth('api')->login($this->editor);

        $pageData = [
            'title' => 'New Test Page',
            'content' => '<p>Test content</p>',
            'status' => 'draft',
            'meta_title' => 'Test Page Meta Title',
            'meta_description' => 'Test page meta description',
        ];

        $response = $this->postJson('/api/pages', $pageData, [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'title' => 'New Test Page',
                    'slug' => 'new-test-page',
                    'content' => '<p>Test content</p>',
                    'status' => 'draft',
                    'meta_title' => 'Test Page Meta Title',
                    'meta_description' => 'Test page meta description',
                    'author' => [
                        'id' => $this->editor->id,
                        'name' => $this->editor->name,
                    ],
                ],
            ]);

        $this->assertDatabaseHas('pages', [
            'title' => 'New Test Page',
            'slug' => 'new-test-page',
            'author_id' => $this->editor->id,
        ]);
    }

    /** @test */
    public function store_accepts_custom_slug()
    {
        $token = auth('api')->login($this->editor);

        $pageData = [
            'title' => 'Custom Slug Page',
            'slug' => 'my-custom-slug',
            'content' => '<p>Test content</p>',
        ];

        $response = $this->postJson('/api/pages', $pageData, [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'slug' => 'my-custom-slug',
                ],
            ]);
    }

    /** @test */
    public function store_validates_slug_format()
    {
        $token = auth('api')->login($this->editor);

        $pageData = [
            'title' => 'Test Page',
            'slug' => 'Invalid Slug With Spaces',
        ];

        $response = $this->postJson('/api/pages', $pageData, [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(422);
    }

    /** @test */
    public function store_with_builder_layout()
    {
        $token = auth('api')->login($this->editor);

        $builderLayout = [
            'version' => 1,
            'blocks' => [
                [
                    'id' => 'block-1',
                    'type' => 'hero',
                    'props' => [
                        'title' => 'Welcome',
                        'subtitle' => 'This is a test',
                        'padding' => 'medium',
                    ],
                ],
            ],
        ];

        $pageData = [
            'title' => 'Builder Page',
            'builder_layout' => $builderLayout,
        ];

        $response = $this->postJson('/api/pages', $pageData, [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(201);
        $this->assertEquals($builderLayout, $response->json('data.builder_layout'));
    }

    /** @test */
    public function show_returns_page_with_content()
    {
        $page = Page::factory()->create([
            'author_id' => $this->editor->id,
            'content' => '<p>Full content here</p>',
            'builder_layout' => ['version' => 1, 'blocks' => []],
        ]);

        $token = auth('api')->login($this->editor);

        $response = $this->getJson("/api/pages/{$page->id}", [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $page->id,
                    'content' => '<p>Full content here</p>',
                    'builder_layout' => ['version' => 1, 'blocks' => []],
                ],
            ]);
    }

    /** @test */
    public function update_modifies_existing_page()
    {
        $page = Page::factory()->create(['author_id' => $this->editor->id]);

        $token = auth('api')->login($this->editor);

        $updateData = [
            'title' => 'Updated Title',
            'content' => '<p>Updated content</p>',
            'meta_title' => 'Updated Meta Title',
        ];

        $response = $this->putJson("/api/pages/{$page->id}", $updateData, [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'title' => 'Updated Title',
                    'content' => '<p>Updated content</p>',
                    'meta_title' => 'Updated Meta Title',
                ],
            ]);

        $this->assertDatabaseHas('pages', [
            'id' => $page->id,
            'title' => 'Updated Title',
        ]);
    }

    /** @test */
    public function destroy_deletes_page()
    {
        $page = Page::factory()->create(['author_id' => $this->editor->id]);

        $token = auth('api')->login($this->editor);

        $response = $this->deleteJson("/api/pages/{$page->id}", [], [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Page deleted.',
            ]);

        $this->assertDatabaseMissing('pages', ['id' => $page->id]);
    }

    /** @test */
    public function publish_sets_status_and_timestamp()
    {
        $page = Page::factory()->create([
            'author_id' => $this->editor->id,
            'status' => 'draft',
            'published_at' => null,
        ]);

        $token = auth('api')->login($this->editor);

        $response = $this->patchJson("/api/pages/{$page->id}/publish", [], [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'status' => 'published',
                ],
            ]);

        $page->refresh();
        $this->assertEquals('published', $page->status);
        $this->assertNotNull($page->published_at);
    }

    /** @test */
    public function unpublish_reverts_to_draft()
    {
        $page = Page::factory()->create([
            'author_id' => $this->editor->id,
            'status' => 'published',
            'published_at' => now(),
        ]);

        $token = auth('api')->login($this->editor);

        $response = $this->patchJson("/api/pages/{$page->id}/unpublish", [], [
            'Authorization' => "Bearer {$token}",
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'status' => 'draft',
                ],
            ]);

        $page->refresh();
        $this->assertEquals('draft', $page->status);
        $this->assertNull($page->published_at);
    }

    /** @test */
    public function show_public_returns_published_page_by_slug()
    {
        $page = Page::factory()->create([
            'slug' => 'public-page',
            'status' => 'published',
            'published_at' => now()->subHour(),
            'author_id' => $this->editor->id,
        ]);

        $response = $this->getJson('/api/public/pages/public-page');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $page->id,
                    'slug' => 'public-page',
                    'status' => 'published',
                ],
            ]);
    }

    /** @test */
    public function show_public_returns_404_for_draft_page()
    {
        Page::factory()->create([
            'slug' => 'draft-page',
            'status' => 'draft',
            'author_id' => $this->editor->id,
        ]);

        $response = $this->getJson('/api/public/pages/draft-page');

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'message' => 'Page not found.',
            ]);
    }

    /** @test */
    public function show_public_returns_404_for_nonexistent_page()
    {
        $response = $this->getJson('/api/public/pages/nonexistent-slug');

        $response->assertStatus(404);
    }

    /** @test */
    public function viewer_can_only_list_and_view_pages()
    {
        $page = Page::factory()->create(['author_id' => $this->editor->id]);
        $token = auth('api')->login($this->viewer);

        // Can list and view
        $this->getJson('/api/pages', ['Authorization' => "Bearer {$token}"])
            ->assertStatus(200);

        $this->getJson("/api/pages/{$page->id}", ['Authorization' => "Bearer {$token}"])
            ->assertStatus(200);

        // Cannot create, update, delete, publish/unpublish
        $this->postJson('/api/pages', ['title' => 'Test'], ['Authorization' => "Bearer {$token}"])
            ->assertStatus(403);

        $this->putJson("/api/pages/{$page->id}", ['title' => 'Updated'], ['Authorization' => "Bearer {$token}"])
            ->assertStatus(403);

        $this->deleteJson("/api/pages/{$page->id}", [], ['Authorization' => "Bearer {$token}"])
            ->assertStatus(403);

        $this->patchJson("/api/pages/{$page->id}/publish", [], ['Authorization' => "Bearer {$token}"])
            ->assertStatus(403);
    }

    /** @test */
    public function editor_can_create_edit_and_publish_but_not_delete()
    {
        $token = auth('api')->login($this->editor);

        // Can create
        $response = $this->postJson('/api/pages', [
            'title' => 'Editor Page',
            'content' => 'Test content',
        ], ['Authorization' => "Bearer {$token}"]);

        $response->assertStatus(201);
        $pageId = $response->json('data.id');

        // Can update and publish
        $this->putJson("/api/pages/{$pageId}", [
            'title' => 'Updated by Editor',
        ], ['Authorization' => "Bearer {$token}"])->assertStatus(200);

        $this->patchJson("/api/pages/{$pageId}/publish", [], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(200);

        // Cannot delete (based on role permissions in seeder)
        $this->deleteJson("/api/pages/{$pageId}", [], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);
    }

    /** @test */
    public function admin_and_super_admin_have_full_access()
    {
        $page = Page::factory()->create(['author_id' => $this->editor->id]);

        foreach ([$this->admin, $this->superAdmin] as $user) {
            $token = auth('api')->login($user);

            // Can perform all operations
            $this->getJson('/api/pages', ['Authorization' => "Bearer {$token}"])
                ->assertStatus(200);

            $this->postJson('/api/pages', [
                'title' => "Page by {$user->name}",
            ], ['Authorization' => "Bearer {$token}"])->assertStatus(201);

            $this->putJson("/api/pages/{$page->id}", [
                'title' => "Updated by {$user->name}",
            ], ['Authorization' => "Bearer {$token}"])->assertStatus(200);

            $this->patchJson("/api/pages/{$page->id}/publish", [], [
                'Authorization' => "Bearer {$token}",
            ])->assertStatus(200);

            // Create a new page to delete (don't delete the shared test page)
            $deleteResponse = $this->postJson('/api/pages', [
                'title' => 'Page to Delete',
            ], ['Authorization' => "Bearer {$token}"]);

            $deletePageId = $deleteResponse->json('data.id');

            $this->deleteJson("/api/pages/{$deletePageId}", [], [
                'Authorization' => "Bearer {$token}",
            ])->assertStatus(200);
        }
    }

    /** @test */
    public function unauthenticated_requests_return_401()
    {
        $page = Page::factory()->create(['author_id' => $this->editor->id]);

        $endpoints = [
            ['GET', '/api/pages'],
            ['POST', '/api/pages'],
            ['GET', "/api/pages/{$page->id}"],
            ['PUT', "/api/pages/{$page->id}"],
            ['DELETE', "/api/pages/{$page->id}"],
            ['PATCH', "/api/pages/{$page->id}/publish"],
            ['PATCH', "/api/pages/{$page->id}/unpublish"],
        ];

        foreach ($endpoints as [$method, $url]) {
            $response = $this->json($method, $url);
            $this->assertEquals(401, $response->status(),
                "Endpoint {$method} {$url} should return 401 without auth");
        }
    }
}