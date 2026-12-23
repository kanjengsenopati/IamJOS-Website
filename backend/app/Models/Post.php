<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    use HasFactory;
    protected $fillable = [
        'type',
        'title',
        'slug',
        'excerpt',
        'content',
        'status',
        'featured_image_id',
        'meta_title',
        'meta_description',
        'author_id',
        'event_start_date',
        'event_end_date',
        'event_location',
        'published_at',
    ];

    protected $casts = [
        'event_start_date' => 'datetime',
        'event_end_date'   => 'datetime',
        'published_at'     => 'datetime',
    ];

    // ─── Scopes ───────────────────────────────────────────────────────────────

    /**
     * Scope to only published posts (status = published AND published_at <= now).
     */
    public function scopePublished($query)
    {
        return $query
            ->where('status', 'published')
            ->where('published_at', '<=', now());
    }

    /**
     * Scope to filter posts by type (blog | news | event).
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('type', $type);
    }

    // ─── Relationships ────────────────────────────────────────────────────────

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function featuredImage()
    {
        return $this->belongsTo(Media::class, 'featured_image_id');
    }

    public function categories()
    {
        return $this->belongsToMany(Category::class, 'post_category');
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class, 'post_tag');
    }
}
