<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class SlugGeneratorService
{
    /**
     * Generate a unique slug from a title for a given table.
     * Format: lowercase, letters/digits/hyphens only, max 200 chars.
     * Appends -2, -3, etc. if slug already exists.
     */
    public function generate(string $title, string $table, ?int $excludeId = null): string
    {
        $base = $this->slugify($title);
        $slug = $base;
        $counter = 2;

        while ($this->exists($slug, $table, $excludeId)) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    /**
     * Convert a title into a URL-safe slug.
     */
    public function slugify(string $title): string
    {
        $slug = strtolower($title);
        $slug = preg_replace('/[^a-z0-9\s-]/', '', $slug);
        $slug = preg_replace('/[\s-]+/', '-', $slug);
        $slug = trim($slug, '-');

        return substr($slug, 0, 200);
    }

    /**
     * Check whether a slug already exists in the given table.
     */
    private function exists(string $slug, string $table, ?int $excludeId): bool
    {
        $query = DB::table($table)->where('slug', $slug);

        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        return $query->exists();
    }
}
