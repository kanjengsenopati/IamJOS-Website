<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostBasicTest extends TestCase
{
    use RefreshDatabase;

    public function test_post_service_basic_functionality(): void
    {
        // Test the core functionality without middleware complications
        $this->withoutMiddleware();
        
        $this->seed(RolesAndPermissionsSeeder::class);
        
        $user = User::factory()->create();
        $user->assignRole('editor');

        // Test POST creation
        $response = $this->actingAs($user, 'api')->postJson('/api/posts', [
            'type' => 'blog',
            'title' => 'Test Post',
            'content' => 'Test content'
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('posts', [
            'title' => 'Test Post',
            'slug' => 'test-post',
            'type' => 'blog'
        ]);

        // Test listing posts
        $response = $this->actingAs($user, 'api')->getJson('/api/posts');
        $response->assertStatus(200);

        // Test public endpoints
        $response = $this->getJson('/api/public/posts?type=blog');
        $response->assertStatus(200);
    }
}