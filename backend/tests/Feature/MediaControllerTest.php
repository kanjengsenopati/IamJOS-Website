<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * Feature tests for MediaController API endpoints.
 * 
 * Tests all CRUD operations for media management including:
 * - File upload validation and processing
 * - Media listing with search and pagination 
 * - Media retrieval
 * - Media deletion with file cleanup
 * - Permission-based access control
 * 
 * **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9**
 */
class MediaControllerTest extends TestCase
{
    use RefreshDatabase;

    protected User $superAdmin;
    protected User $admin;
    protected User $editor;
    protected User $viewer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
        
        // Create users with different roles
        $this->superAdmin = User::factory()->create();
        $this->superAdmin->assignRole('super_admin');
        
        $this->admin = User::factory()->create();
        $this->admin->assignRole('admin');
        
        $this->editor = User::factory()->create();
        $this->editor->assignRole('editor');
        
        $this->viewer = User::factory()->create();
        $this->viewer->assignRole('viewer');

        // Set up fake storage for file operations
        Storage::fake('public');
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // Upload Tests (POST /api/media)
    // ═══════════════════════════════════════════════════════════════════════════

    /** @test */
    public function authorized_user_can_upload_valid_image_file()
    {
        $file = UploadedFile::fake()->image('test-image.jpg', 800, 600)->size(2048); // 2MB

        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'success',
            'message',
            'data' => [
                'id',
                'original_filename',
                'file_path',
                'thumbnail_300',
                'thumbnail_800',
                'file_size',
                'mime_type',
                'uploader_id',
                'created_at',
                'file_url',
                'thumbnail_300_url',
                'thumbnail_800_url',
            ]
        ]);

        $this->assertTrue($response->json('success'));
        $this->assertEquals('test-image.jpg', $response->json('data.original_filename'));
        $this->assertEquals('image/jpeg', $response->json('data.mime_type'));
        $this->assertEquals($this->editor->id, $response->json('data.uploader_id'));
        $this->assertNotNull($response->json('data.thumbnail_300'));
        $this->assertNotNull($response->json('data.thumbnail_800'));

        // Verify file exists in storage
        $filePath = $response->json('data.file_path');
        Storage::disk('public')->assertExists($filePath);

        // Verify database record
        $this->assertDatabaseHas('media', [
            'original_filename' => 'test-image.jpg',
            'mime_type' => 'image/jpeg',
            'uploader_id' => $this->editor->id,
        ]);
    }

    /** @test */
    public function can_upload_png_image_with_thumbnails()
    {
        $file = UploadedFile::fake()->image('test.png', 1200, 900)->size(1500); // 1.5MB PNG

        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'original_filename' => 'test.png',
                'mime_type' => 'image/png'
            ]
        ]);
        
        $this->assertNotNull($response->json('data.thumbnail_300'));
        $this->assertNotNull($response->json('data.thumbnail_800'));
    }

    /** @test */
    public function can_upload_webp_image_with_thumbnails()
    {
        // Create a fake WebP file
        $file = UploadedFile::fake()->create('test.webp', 1024, 'image/webp');

        $response = $this->actingAs($this->admin, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'original_filename' => 'test.webp',
                'mime_type' => 'image/webp'
            ]
        ]);

        // WebP should generate thumbnails
        $this->assertNotNull($response->json('data.thumbnail_300'));
        $this->assertNotNull($response->json('data.thumbnail_800'));
    }

    /** @test */
    public function can_upload_svg_image_without_thumbnails()
    {
        $file = UploadedFile::fake()->create('icon.svg', 512, 'image/svg+xml');

        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'original_filename' => 'icon.svg',
                'mime_type' => 'image/svg+xml'
            ]
        ]);

        // SVG should not generate thumbnails
        $this->assertNull($response->json('data.thumbnail_300'));
        $this->assertNull($response->json('data.thumbnail_800'));
    }

    /** @test */
    public function can_upload_pdf_document_without_thumbnails()
    {
        $file = UploadedFile::fake()->create('document.pdf', 2048, 'application/pdf');

        $response = $this->actingAs($this->superAdmin, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'original_filename' => 'document.pdf',
                'mime_type' => 'application/pdf'
            ]
        ]);

        // PDF should not generate thumbnails
        $this->assertNull($response->json('data.thumbnail_300'));
        $this->assertNull($response->json('data.thumbnail_800'));
    }

    /** @test */
    public function upload_rejects_file_exceeding_10mb_limit()
    {
        // Create a file larger than 10MB
        $file = UploadedFile::fake()->create('large-file.jpg', 11 * 1024); // 11MB

        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(400);
        $response->assertJson([
            'success' => false
        ]);
        $this->assertStringContains('10MB', $response->json('message'));

        // Verify no file stored
        $this->assertEquals(0, Media::count());
    }

    /** @test */
    public function upload_rejects_unsupported_file_types()
    {
        $unsupportedFiles = [
            UploadedFile::fake()->create('script.js', 100, 'application/javascript'),
            UploadedFile::fake()->create('document.docx', 200, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
            UploadedFile::fake()->create('archive.zip', 300, 'application/zip'),
            UploadedFile::fake()->create('video.mp4', 500, 'video/mp4'),
        ];

        foreach ($unsupportedFiles as $file) {
            $response = $this->actingAs($this->editor, 'api')
                ->postJson('/api/media', ['file' => $file]);

            $response->assertStatus(400);
            $response->assertJson(['success' => false]);
            $this->assertStringContains('Invalid file type', $response->json('message'));
        }

        // Verify no files stored
        $this->assertEquals(0, Media::count());
    }

    /** @test */
    public function upload_requires_file_parameter()
    {
        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', []); // No file

        $response->assertStatus(400);
        $response->assertJson([
            'success' => false,
            'message' => 'Validation error',
            'errors' => [
                'file' => ['The file field is required.']
            ]
        ]);
    }

    /** @test */
    public function upload_requires_editor_or_higher_role()
    {
        $file = UploadedFile::fake()->image('test.jpg');

        // Viewer should be denied
        $response = $this->actingAs($this->viewer, 'api')
            ->postJson('/api/media', ['file' => $file]);
        $response->assertStatus(403);

        // Editor+ should succeed
        foreach ([$this->editor, $this->admin, $this->superAdmin] as $user) {
            $response = $this->actingAs($user, 'api')
                ->postJson('/api/media', ['file' => UploadedFile::fake()->image('test.jpg')]);
            $response->assertStatus(201);
        }
    }

    /** @test */
    public function unauthenticated_user_cannot_upload()
    {
        $file = UploadedFile::fake()->image('test.jpg');

        $response = $this->postJson('/api/media', ['file' => $file]);
        $response->assertStatus(401);
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // Index Tests (GET /api/media)
    // ═══════════════════════════════════════════════════════════════════════════

    /** @test */
    public function can_list_media_files_with_pagination()
    {
        // Create test media files
        Media::factory()->count(20)->create();

        $response = $this->actingAs($this->editor, 'api')
            ->getJson('/api/media');

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'success',
            'data' => [
                'data' => [
                    '*' => [
                        'id',
                        'original_filename',
                        'file_path',
                        'file_size',
                        'mime_type',
                        'uploader_id',
                        'created_at',
                        'file_url',
                        'thumbnail_300_url',
                        'thumbnail_800_url',
                    ]
                ],
                'meta' => [
                    'current_page',
                    'last_page',
                    'per_page',
                    'total',
                ]
            ]
        ]);

        $this->assertTrue($response->json('success'));
        $this->assertEquals(15, count($response->json('data.data'))); // Default pagination
        $this->assertEquals(20, $response->json('data.meta.total'));
        $this->assertEquals(15, $response->json('data.meta.per_page'));
        $this->assertEquals(1, $response->json('data.meta.current_page'));
        $this->assertEquals(2, $response->json('data.meta.last_page'));
    }

    /** @test */
    public function can_search_media_by_filename()
    {
        Media::factory()->create(['original_filename' => 'company-logo.png']);
        Media::factory()->create(['original_filename' => 'background-image.jpg']);
        Media::factory()->create(['original_filename' => 'user-avatar.jpg']);
        Media::factory()->create(['original_filename' => 'document.pdf']);

        $response = $this->actingAs($this->editor, 'api')
            ->getJson('/api/media?q=logo');

        $response->assertStatus(200);
        $data = $response->json('data.data');
        $this->assertEquals(1, count($data));
        $this->assertEquals('company-logo.png', $data[0]['original_filename']);

        // Test partial matching
        $response = $this->actingAs($this->editor, 'api')
            ->getJson('/api/media?q=image');

        $response->assertStatus(200);
        $data = $response->json('data.data');
        $this->assertEquals(2, count($data)); // background-image.jpg and user-avatar.jpg
    }

    /** @test */
    public function can_filter_media_by_type()
    {
        Media::factory()->image()->count(3)->create();
        Media::factory()->pdf()->count(2)->create();

        // Filter for images
        $response = $this->actingAs($this->editor, 'api')
            ->getJson('/api/media?type=image');

        $response->assertStatus(200);
        $data = $response->json('data.data');
        $this->assertEquals(3, count($data));
        
        foreach ($data as $item) {
            $this->assertStringStartsWith('image/', $item['mime_type']);
        }

        // Filter for documents (PDF)
        $response = $this->actingAs($this->editor, 'api')
            ->getJson('/api/media?type=document');

        $response->assertStatus(200);
        $data = $response->json('data.data');
        $this->assertEquals(2, count($data));
        
        foreach ($data as $item) {
            $this->assertEquals('application/pdf', $item['mime_type']);
        }
    }

    /** @test */
    public function media_list_requires_editor_or_higher_role()
    {
        // Viewer should be denied
        $response = $this->actingAs($this->viewer, 'api')->getJson('/api/media');
        $response->assertStatus(403);

        // Editor+ should succeed
        foreach ([$this->editor, $this->admin, $this->superAdmin] as $user) {
            $response = $this->actingAs($user, 'api')->getJson('/api/media');
            $response->assertStatus(200);
        }
    }

    /** @test */
    public function media_list_orders_by_newest_first()
    {
        // Create media with different timestamps
        $oldest = Media::factory()->create(['original_filename' => 'old-file.jpg']);
        $oldest->created_at = now()->subDays(2);
        $oldest->save();

        $newest = Media::factory()->create(['original_filename' => 'new-file.jpg']);
        $newest->created_at = now();
        $newest->save();

        $response = $this->actingAs($this->editor, 'api')->getJson('/api/media');

        $response->assertStatus(200);
        $data = $response->json('data.data');
        
        // Should be ordered newest first
        $this->assertEquals('new-file.jpg', $data[0]['original_filename']);
        $this->assertEquals('old-file.jpg', $data[1]['original_filename']);
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // Show Tests (GET /api/media/{id})
    // ═══════════════════════════════════════════════════════════════════════════

    /** @test */
    public function can_retrieve_media_by_id()
    {
        $media = Media::factory()->create([
            'original_filename' => 'test-media.jpg',
            'mime_type' => 'image/jpeg'
        ]);

        $response = $this->actingAs($this->editor, 'api')
            ->getJson("/api/media/{$media->id}");

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'data' => [
                'id' => $media->id,
                'original_filename' => 'test-media.jpg',
                'mime_type' => 'image/jpeg'
            ]
        ]);
    }

    /** @test */
    public function returns_404_for_nonexistent_media()
    {
        $response = $this->actingAs($this->editor, 'api')
            ->getJson('/api/media/99999');

        $response->assertStatus(404);
        $response->assertJson([
            'success' => false,
            'message' => 'Media file not found.'
        ]);
    }

    /** @test */
    public function media_show_requires_editor_or_higher_role()
    {
        $media = Media::factory()->create();

        // Viewer should be denied
        $response = $this->actingAs($this->viewer, 'api')
            ->getJson("/api/media/{$media->id}");
        $response->assertStatus(403);

        // Editor+ should succeed
        foreach ([$this->editor, $this->admin, $this->superAdmin] as $user) {
            $response = $this->actingAs($user, 'api')
                ->getJson("/api/media/{$media->id}");
            $response->assertStatus(200);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // Delete Tests (DELETE /api/media/{id})
    // ═══════════════════════════════════════════════════════════════════════════

    /** @test */
    public function can_delete_media_and_files()
    {
        // Create media files in storage
        $originalFile = 'media/test-file.jpg';
        $thumbnail300 = 'media/thumbnails/300x300/test-file.jpg';
        $thumbnail800 = 'media/thumbnails/800x600/test-file.jpg';

        Storage::disk('public')->put($originalFile, 'fake content');
        Storage::disk('public')->put($thumbnail300, 'fake thumbnail');
        Storage::disk('public')->put($thumbnail800, 'fake thumbnail');

        $media = Media::factory()->create([
            'file_path' => $originalFile,
            'thumbnail_300' => $thumbnail300,
            'thumbnail_800' => $thumbnail800,
        ]);

        // Verify files exist before deletion
        Storage::disk('public')->assertExists($originalFile);
        Storage::disk('public')->assertExists($thumbnail300);
        Storage::disk('public')->assertExists($thumbnail800);

        $response = $this->actingAs($this->editor, 'api')
            ->deleteJson("/api/media/{$media->id}");

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'message' => 'Media file deleted.'
        ]);

        // Verify database record is deleted
        $this->assertDatabaseMissing('media', ['id' => $media->id]);

        // Verify all files are deleted from storage
        Storage::disk('public')->assertMissing($originalFile);
        Storage::disk('public')->assertMissing($thumbnail300);
        Storage::disk('public')->assertMissing($thumbnail800);
    }

    /** @test */
    public function can_delete_media_with_missing_files()
    {
        // Create media record but don't create actual files
        $media = Media::factory()->create([
            'file_path' => 'media/nonexistent.jpg',
            'thumbnail_300' => 'media/thumbnails/300x300/nonexistent.jpg',
            'thumbnail_800' => 'media/thumbnails/800x600/nonexistent.jpg',
        ]);

        $response = $this->actingAs($this->admin, 'api')
            ->deleteJson("/api/media/{$media->id}");

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'message' => 'Media file deleted.'
        ]);

        // Database record should still be deleted
        $this->assertDatabaseMissing('media', ['id' => $media->id]);
    }

    /** @test */
    public function delete_returns_404_for_nonexistent_media()
    {
        $response = $this->actingAs($this->editor, 'api')
            ->deleteJson('/api/media/99999');

        $response->assertStatus(404);
        $response->assertJson([
            'success' => false,
            'message' => 'Media file not found.'
        ]);
    }

    /** @test */
    public function media_delete_requires_editor_or_higher_role()
    {
        $media = Media::factory()->create();

        // Viewer should be denied
        $response = $this->actingAs($this->viewer, 'api')
            ->deleteJson("/api/media/{$media->id}");
        $response->assertStatus(403);

        // Editor+ should succeed
        foreach ([$this->editor, $this->admin, $this->superAdmin] as $user) {
            $media = Media::factory()->create();
            $response = $this->actingAs($user, 'api')
                ->deleteJson("/api/media/{$media->id}");
            $response->assertStatus(200);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // Edge Cases & Error Handling
    // ═══════════════════════════════════════════════════════════════════════════

    /** @test */
    public function handles_storage_failures_gracefully()
    {
        // Test case where storage fails (this is harder to simulate, 
        // but we can at least test the service behavior)
        $file = UploadedFile::fake()->image('test.jpg', 800, 600);

        // Mock storage disk to return false
        Storage::shouldReceive('disk->put')->andReturn(false);

        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);

        // Should handle the error gracefully
        $this->assertContains($response->status(), [400, 500]);
        $response->assertJson(['success' => false]);
    }

    /** @test */
    public function empty_media_list_returns_correct_structure()
    {
        $response = $this->actingAs($this->editor, 'api')->getJson('/api/media');

        $response->assertStatus(200);
        $response->assertJson([
            'success' => true,
            'data' => [
                'data' => [],
                'meta' => [
                    'current_page' => 1,
                    'total' => 0,
                    'per_page' => 15,
                    'last_page' => 1,
                ]
            ]
        ]);
    }

    /** @test */
    public function file_with_unicode_filename_handled_correctly()
    {
        $file = UploadedFile::fake()->image('测试图片.jpg', 400, 300);

        $response = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);

        $response->assertStatus(201);
        $response->assertJson([
            'success' => true,
            'data' => [
                'original_filename' => '测试图片.jpg'
            ]
        ]);

        // File path should be properly slugified
        $filePath = $response->json('data.file_path');
        $this->assertStringContains('media/', $filePath);
        
        // Verify file exists in storage
        Storage::disk('public')->assertExists($filePath);
    }
}