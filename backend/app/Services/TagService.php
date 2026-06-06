<?php

namespace App\Services;

use App\Models\Tag;

class TagService
{
    public function __construct(private SlugGeneratorService $slugger) {}

    /**
     * Get all tags ordered by name.
     *
     * @return \Illuminate\Database\Eloquent\Collection<int, Tag>
     */
    public function getAll()
    {
        return Tag::orderBy('name')->get();
    }

    /**
     * Create a new tag, auto-generating slug if not provided.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Tag
    {
        if (empty($data['slug'])) {
            $data['slug'] = $this->slugger->generate($data['name'], 'tags');
        }

        return Tag::create($data);
    }

    /**
     * Delete a tag if it's not in use by any posts.
     */
    public function delete(Tag $tag): bool
    {
        // Check if tag is in use
        if ($tag->posts()->exists()) {
            return false;
        }

        $tag->delete();
        return true;
    }
}