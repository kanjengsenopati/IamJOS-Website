<?php

namespace Tests\Unit;

use App\Models\Menu;
use App\Models\MenuItem;
use App\Models\Page;
use App\Models\Post;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Media;
use App\Models\HomepageConfig;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_models_can_be_instantiated(): void
    {
        // Test all models can be created without errors
        $models = [
            Menu::class,
            MenuItem::class,
            Page::class,
            Post::class,
            Category::class,
            Tag::class,
            Media::class,
            HomepageConfig::class,
            Setting::class,
            User::class,
        ];

        foreach ($models as $modelClass) {
            $model = new $modelClass();
            $this->assertInstanceOf($modelClass, $model);
        }
    }

    public function test_user_model_has_correct_fillable_and_casts(): void
    {
        $user = new User();
        
        $this->assertEquals([
            'name',
            'email', 
            'password',
            'is_active',
        ], $user->getFillable());

        $this->assertArrayHasKey('is_active', $user->getCasts());
    }

    public function test_menu_model_relationships(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        
        $menu = Menu::create(['name' => 'Test Menu', 'position' => 'header']);
        $menuItem = MenuItem::create([
            'menu_id' => $menu->id,
            'label' => 'Test Item',
            'url' => '/test',
            'sort_order' => 1
        ]);

        $this->assertInstanceOf(MenuItem::class, $menu->items()->first());
        $this->assertInstanceOf(Menu::class, $menuItem->menu);
    }

    public function test_post_model_relationships_and_scopes(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        
        $user = User::factory()->create();
        $user->assignRole('editor');
        
        $category = Category::create(['name' => 'Test Category', 'slug' => 'test-category']);
        $tag = Tag::create(['name' => 'Test Tag', 'slug' => 'test-tag']);
        
        $post = Post::create([
            'type' => 'blog',
            'title' => 'Test Post',
            'slug' => 'test-post',
            'content' => 'Test content',
            'status' => 'published',
            'author_id' => $user->id,
            'published_at' => now()
        ]);

        $post->categories()->attach($category);
        $post->tags()->attach($tag);

        $this->assertInstanceOf(User::class, $post->author);
        $this->assertCount(1, $post->categories);
        $this->assertCount(1, $post->tags);
        
        // Test scopes
        $publishedPosts = Post::published()->get();
        $this->assertCount(1, $publishedPosts);
        
        $blogPosts = Post::ofType('blog')->get();
        $this->assertCount(1, $blogPosts);
    }

    public function test_page_model_scope(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        
        $user = User::factory()->create();
        $user->assignRole('editor');
        
        $publishedPage = Page::create([
            'title' => 'Published Page',
            'slug' => 'published-page',
            'content' => 'Test content',
            'status' => 'published',
            'author_id' => $user->id,
            'published_at' => now()->subHour()
        ]);

        $draftPage = Page::create([
            'title' => 'Draft Page',
            'slug' => 'draft-page', 
            'content' => 'Test content',
            'status' => 'draft',
            'author_id' => $user->id
        ]);

        $publishedPages = Page::published()->get();
        $this->assertCount(1, $publishedPages);
        $this->assertEquals('published-page', $publishedPages->first()->slug);
    }

    public function test_homepage_config_singleton_helper(): void
    {
        $config = HomepageConfig::getInstance();
        $this->assertInstanceOf(HomepageConfig::class, $config);
        
        // Test it returns the same instance after creation
        $config->hero_title = 'Test Title';
        $config->save();
        
        $config2 = HomepageConfig::getInstance();
        $this->assertEquals('Test Title', $config2->hero_title);
    }

    public function test_setting_static_helpers(): void
    {
        Setting::setValue('test_key', 'test_value');
        
        $value = Setting::getValue('test_key');
        $this->assertEquals('test_value', $value);
        
        $defaultValue = Setting::getValue('nonexistent_key', 'default');
        $this->assertEquals('default', $defaultValue);
    }

    public function test_media_model_url_accessors(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        
        $user = User::factory()->create();
        
        $media = Media::create([
            'original_filename' => 'test.jpg',
            'file_path' => 'media/test.jpg',
            'thumbnail_300' => 'media/test_300.jpg',
            'thumbnail_800' => 'media/test_800.jpg',
            'file_size' => 1024,
            'mime_type' => 'image/jpeg',
            'uploader_id' => $user->id,
            'created_at' => now()
        ]);

        $this->assertStringContains('media/test.jpg', $media->file_url);
        $this->assertStringContains('media/test_300.jpg', $media->thumbnail_300_url);
        $this->assertStringContains('media/test_800.jpg', $media->thumbnail_800_url);
    }
}