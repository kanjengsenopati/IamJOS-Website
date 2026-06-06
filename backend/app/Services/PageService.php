<?php

namespace App\Services;

use App\Models\Page;

class PageService
{
    public function __construct(private SlugGeneratorService $slugger) {}

    /**
     * Create a new page, auto-generating slug if not provided.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, int $authorId): Page
    {
        if (empty($data['slug'])) {
            $data['slug'] = $this->slugger->generate($data['title'], 'pages');
        }

        return Page::create(array_merge($data, ['author_id' => $authorId]));
    }

    /**
     * Update an existing page.
     * Regenerates slug from title if the title changed and slug was not manually provided.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Page $page, array $data): Page
    {
        // Regenerate slug if title changed and no explicit slug was provided
        if (isset($data['title']) && $data['title'] !== $page->title && ! isset($data['slug'])) {
            $data['slug'] = $this->slugger->generate($data['title'], 'pages', $page->id);
        }

        $page->update($data);

        return $page->fresh();
    }

    /**
     * Delete a page.
     */
    public function delete(Page $page): void
    {
        $page->delete();
    }

    /**
     * Publish a page: set status to published and record the published timestamp.
     */
    public function publish(Page $page): Page
    {
        $page->update([
            'status'       => 'published',
            'published_at' => now(),
        ]);

        return $page->fresh();
    }

    /**
     * Unpublish a page: revert to draft and clear the published timestamp.
     */
    public function unpublish(Page $page): Page
    {
        $page->update([
            'status'       => 'draft',
            'published_at' => null,
        ]);

        return $page->fresh();
    }

    /**
     * Save a page builder block layout to the page.
     *
     * @param  array<mixed>  $blocks
     */
    public function saveBuilderLayout(Page $page, array $blocks): Page
    {
        $page->update(['builder_layout' => $blocks]);

        return $page->fresh();
    }
}
