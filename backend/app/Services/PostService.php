<?php

namespace App\Services;

use App\Models\Post;

class PostService
{
    public function __construct(private SlugGeneratorService $slugger) {}

    /**
     * Create a new post, auto-generating slug if not provided.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, int $authorId): Post
    {
        if (empty($data['slug'])) {
            $data['slug'] = $this->slugger->generate($data['title'], 'posts');
        }

        return Post::create(array_merge($data, ['author_id' => $authorId]));
    }

    /**
     * Update an existing post.
     * Preserves the existing slug on partial updates to avoid breaking published URLs.
     * Only auto-generates a slug if explicitly empty or when the post has no slug yet.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Post $post, array $data): Post
    {
        if (array_key_exists('slug', $data) && empty($data['slug'])) {
            $title = $data['title'] ?? $post->title;
            $data['slug'] = $this->slugger->generate($title, 'posts', $post->id);
        } elseif (empty($post->slug)) {
            $title = $data['title'] ?? $post->title;
            $data['slug'] = $this->slugger->generate($title, 'posts', $post->id);
        }

        $post->update($data);

        return $post->refresh();
    }

    /**
     * Delete a post.
     */
    public function delete(Post $post): void
    {
        $post->delete();
    }

    /**
     * Publish a post: set status to published and record the published timestamp.
     */
    public function publish(Post $post): Post
    {
        $post->update([
            'status'       => 'published',
            'published_at' => now(),
        ]);

        // Reload the model to ensure we have fresh data
        return Post::find($post->id);
    }

    /**
     * Unpublish a post: revert to draft and clear the published timestamp.
     */
    public function unpublish(Post $post): Post
    {
        $post->update([
            'status'       => 'draft',
            'published_at' => null,
        ]);

        // Reload the model to ensure we have fresh data
        return Post::find($post->id);
    }

    /**
     * Attach categories to a post (replace existing associations).
     *
     * @param  array<int>  $categoryIds
     */
    public function attachCategories(Post $post, array $categoryIds): Post
    {
        $post->categories()->sync($categoryIds);

        return $post->refresh()->load('categories');
    }

    /**
     * Attach tags to a post (replace existing associations).
     *
     * @param  array<int>  $tagIds
     */
    public function attachTags(Post $post, array $tagIds): Post
    {
        $post->tags()->sync($tagIds);

        return $post->refresh()->load('tags');
    }
}