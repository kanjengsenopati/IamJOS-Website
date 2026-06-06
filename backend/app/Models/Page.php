<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'content',
        'builder_layout',
        'status',
        'meta_title',
        'meta_description',
        'author_id',
        'published_at',
    ];

    protected $casts = [
        'builder_layout' => 'array',
        'published_at'   => 'datetime',
    ];

    // ─── Scopes ───────────────────────────────────────────────────────────────

    /**
     * Scope to only published pages (status = published AND published_at <= now).
     */
    public function scopePublished($query)
    {
        return $query
            ->where('status', 'published')
            ->where('published_at', '<=', now());
    }

    // ─── Relationships ────────────────────────────────────────────────────────

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
