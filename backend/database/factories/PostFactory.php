<?php

namespace Database\Factories;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Post>
 */
class PostFactory extends Factory
{
    protected $model = Post::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->sentence(4);
        
        return [
            'type' => fake()->randomElement(['blog', 'news', 'event']),
            'title' => $title,
            'slug' => \Str::slug($title),
            'content' => fake()->paragraphs(3, true),
            'status' => fake()->randomElement(['draft', 'published']),
            'meta_title' => fake()->sentence(6),
            'meta_description' => fake()->sentence(10),
            'author_id' => User::factory(),
            'published_at' => function (array $attributes) {
                return $attributes['status'] === 'published' ? now() : null;
            },
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /**
     * Indicate that the post is published.
     */
    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'published_at' => now(),
        ]);
    }

    /**
     * Indicate that the post is a draft.
     */
    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'draft',
            'published_at' => null,
        ]);
    }

    /**
     * Indicate that the post is a blog post.
     */
    public function blog(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'blog',
        ]);
    }

    /**
     * Indicate that the post is a news post.
     */
    public function news(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'news',
        ]);
    }

    /**
     * Indicate that the post is an event post.
     */
    public function event(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'event',
            'event_start_date' => fake()->dateTimeBetween('now', '+1 month'),
            'event_end_date' => fake()->dateTimeBetween('+1 month', '+2 months'),
            'event_location' => fake()->address(),
        ]);
    }
}