<?php

namespace App\Services;

use App\Models\Category;

class CategoryService
{
    public function __construct(private SlugGeneratorService $slugger) {}

    /**
     * Get all categories ordered by name.
     *
     * @return \Illuminate\Database\Eloquent\Collection<int, Category>
     */
    public function getAll()
    {
        return Category::orderBy('name')->get();
    }

    /**
     * Create a new category, auto-generating slug if not provided.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Category
    {
        if (empty($data['slug'])) {
            $data['slug'] = $this->slugger->generate($data['name'], 'categories');
        }

        return Category::create($data);
    }

    /**
     * Delete a category if it's not in use by any posts.
     */
    public function delete(Category $category): bool
    {
        // Check if category is in use
        if ($category->posts()->exists()) {
            return false;
        }

        $category->delete();
        return true;
    }
}