<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DemoRequest;
use App\Models\Faq;
use App\Models\Media;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Database\Seeders\IamjosContentSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class SsotSyncTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;
    private User $editor;
    private string $superAdminToken;
    private string $editorToken;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->superAdmin = User::where('email', 'admin@cms.local')->firstOrFail();
        $this->superAdminToken = JWTAuth::fromUser($this->superAdmin);

        $this->editor = User::factory()->create();
        $this->editor->assignRole('editor');
        $this->editorToken = JWTAuth::fromUser($this->editor);
    }

    public function test_editor_cannot_update_settings(): void
    {
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
            ->putJson('/api/settings', ['site_name' => 'Blocked'])
            ->assertStatus(403);
    }

    public function test_settings_public_and_admin_sync(): void
    {
        $publicRes = $this->getJson('/api/public/settings');
        $publicRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.site_name', 'IamJOS');

        // Super admin updates bilingual settings + maintenance_mode
        $updateRes = $this->withHeaders(['Authorization' => 'Bearer ' . $this->superAdminToken])
            ->putJson('/api/settings', [
                'site_name'            => 'IamJOS Scholarly',
                'site_tagline'         => 'Infrastruktur Jurnal',
                'site_tagline_en'      => 'Journal Infrastructure',
                'header_cta_label'     => 'Jadwalkan Demo',
                'header_cta_label_en'  => 'Schedule Demo',
                'maintenance_mode'     => true,
            ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.site_name', 'IamJOS Scholarly')
            ->assertJsonPath('data.site_tagline_en', 'Journal Infrastructure')
            ->assertJsonPath('data.maintenance_mode', true);

        // Public endpoint immediately reflects updated SSOT
        $this->getJson('/api/public/settings')
            ->assertStatus(200)
            ->assertJsonPath('data.site_name', 'IamJOS Scholarly')
            ->assertJsonPath('data.header_cta_label_en', 'Schedule Demo')
            ->assertJsonPath('data.maintenance_mode', true);
    }

    public function test_homepage_modern_hero_and_bilingual_sections_config(): void
    {
        $sections = IamjosContentSeeder::defaultSectionsConfig();
        $sections['visibility']['challenges'] = false;
        $sections['id']['about']['title'] = 'Judul Tentang Dinamis';
        $sections['en']['about']['title'] = 'Dynamic About Title';

        $res = $this->withHeaders(['Authorization' => 'Bearer ' . $this->superAdminToken])
            ->putJson('/api/homepage', [
                'hero_eyebrow'              => 'Eyebrow Baru',
                'hero_title'                => 'Judul Hero Dinamis',
                'hero_secondary_cta_label'  => 'Hubungi Kami',
                'hero_secondary_cta_url'    => '#demonstration',
                'hero_bg_preset'            => 'light_manuscript',
                'hero_grid_opacity'         => 45,
                'hero_overlay_opacity'      => 60,
                'hero_show_focus_panel'     => false,
                'hero_text_animation'       => 'word_reveal',
                'hero_text_animation_speed' => 'fast',
                'sections_config'           => $sections,
            ]);

        $res->assertStatus(200)
            ->assertJsonPath('data.hero_eyebrow', 'Eyebrow Baru')
            ->assertJsonPath('data.hero_bg_preset', 'light_manuscript')
            ->assertJsonPath('data.hero_show_focus_panel', false)
            ->assertJsonPath('data.sections_config.visibility.challenges', false)
            ->assertJsonPath('data.sections_config.en.about.title', 'Dynamic About Title');

        $this->getJson('/api/public/homepage')
            ->assertStatus(200)
            ->assertJsonPath('data.hero_title', 'Judul Hero Dinamis')
            ->assertJsonPath('data.sections_config.id.about.title', 'Judul Tentang Dinamis');
    }

    public function test_faq_crud_uses_api_guard_and_supports_bilingual_fields(): void
    {
        $createRes = $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
            ->postJson('/api/faqs', [
                'question'    => 'Apa itu SSOT?',
                'question_en' => 'What is SSOT?',
                'answer'      => 'Sumber kebenaran tunggal.',
                'answer_en'   => 'Single Source of Truth.',
                'order_index' => 1,
                'status'      => 'published',
            ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('data.created_by', $this->editor->id)
            ->assertJsonPath('data.question_en', 'What is SSOT?');

        $faqId = $createRes->json('data.id');

        $this->getJson('/api/public/faqs')
            ->assertStatus(200)
            ->assertJsonFragment([
                'id'          => $faqId,
                'question'    => 'Apa itu SSOT?',
                'question_en' => 'What is SSOT?',
            ]);

        $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
            ->deleteJson("/api/faqs/{$faqId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('faqs', ['id' => $faqId]);
    }

    public function test_demo_request_public_submission_and_admin_inbox(): void
    {
        // Validation error on empty payload
        $this->postJson('/api/public/demo-requests', [])->assertStatus(422);

        // Valid public submission
        $submitRes = $this->postJson('/api/public/demo-requests', [
            'name'        => 'Dr. Budi Santoso',
            'institution' => 'Universitas Nusantara',
            'role'        => 'Pengelola Jurnal / Kantor Editorial',
            'email'       => 'budi@univ.ac.id',
            'notes'       => 'Kami mengelola 12 jurnal aktif.',
        ]);

        $submitRes->assertStatus(201)
            ->assertJsonPath('data.status', 'new')
            ->assertJsonPath('data.institution', 'Universitas Nusantara');

        $id = $submitRes->json('data.id');

        // Unauthenticated cannot read inbox
        $this->getJson('/api/demo-requests')->assertStatus(401);

        // Editor/Admin can read, update, and delete
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
            ->getJson('/api/demo-requests')
            ->assertStatus(200)
            ->assertJsonPath('data.counts.new', 1);

        $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
            ->patchJson("/api/demo-requests/{$id}", [
                'status'      => 'scheduled',
                'admin_notes' => 'Dijadwalkan Jumat 10:00 WIB',
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'scheduled')
            ->assertJsonPath('data.admin_notes', 'Dijadwalkan Jumat 10:00 WIB');

        $this->withHeaders(['Authorization' => 'Bearer ' . $this->editorToken])
            ->deleteJson("/api/demo-requests/{$id}")
            ->assertStatus(200);

        $this->assertDatabaseCount('demo_requests', 0);
    }

    public function test_public_posts_filter_by_category_tag_and_returns_excerpt(): void
    {
        $cat = Category::create(['name' => 'Editorial', 'slug' => 'editorial']);
        $tag = Tag::create(['name' => 'Metadata', 'slug' => 'metadata']);

        $post = Post::create([
            'type'         => 'blog',
            'title'        => 'Artikel Uji Kategori',
            'slug'         => 'artikel-uji-kategori',
            'excerpt'      => 'Ringkasan singkat artikel.',
            'content'      => '<p>Isi lengkap</p>',
            'status'       => 'published',
            'author_id'    => $this->superAdmin->id,
            'published_at' => now()->subHour(),
        ]);
        $post->categories()->attach($cat->id);
        $post->tags()->attach($tag->id);

        $this->getJson('/api/public/posts?category=editorial')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.excerpt', 'Ringkasan singkat artikel.');

        $this->getJson('/api/public/posts?tag=metadata')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data.data');

        $this->getJson('/api/public/posts?category=tidak-ada')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data.data');
    }

    public function test_public_media_file_endpoint(): void
    {
        Storage::fake('public');
        $file = UploadedFile::fake()->image('hero-bg.png', 400, 300);

        $uploadRes = $this->actingAs($this->editor, 'api')
            ->postJson('/api/media', ['file' => $file]);
        $uploadRes->assertStatus(201);

        $mediaId = $uploadRes->json('data.id');

        // Public access without auth token
        $this->get("/api/media/{$mediaId}/file")
            ->assertStatus(200);

        $this->get('/api/media/999999/file')
            ->assertStatus(404);
    }

    public function test_homepage_auto_created_row_exposes_all_columns_and_validates_sections_config(): void
    {
        // Fresh DB (no homepage_config row yet) should still expose all schema columns
        $this->getJson('/api/public/homepage')
            ->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'id',
                    'hero_eyebrow',
                    'hero_title',
                    'hero_subtitle',
                    'hero_bg_preset',
                    'sections_config',
                    'builder_layout',
                ],
            ]);

        // Invalid visibility boolean should fail validation with 422
        $this->withHeaders(['Authorization' => 'Bearer ' . $this->superAdminToken])
            ->putJson('/api/homepage', [
                'sections_config' => [
                    'visibility' => [
                        'hero' => 'not-a-boolean',
                    ],
                ],
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['sections_config.visibility.hero']);
    }
}
