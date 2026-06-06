<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    protected $fillable = [
        'original_filename',
        'file_path',
        'thumbnail_300',
        'thumbnail_800',
        'file_size',
        'mime_type',
        'uploader_id',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    /**
     * Media only has created_at (set manually), no updated_at.
     */
    public $timestamps = false;

    const CREATED_AT = 'created_at';
    const UPDATED_AT = null;

    /**
     * Append computed URL accessors to serialized output.
     */
    protected $appends = [
        'file_url',
        'thumbnail_300_url',
        'thumbnail_800_url',
    ];

    // ─── Accessors ────────────────────────────────────────────────────────────

    public function getFileUrlAttribute(): ?string
    {
        return $this->file_path ? Storage::url($this->file_path) : null;
    }

    public function getThumbnail300UrlAttribute(): ?string
    {
        return $this->thumbnail_300 ? Storage::url($this->thumbnail_300) : null;
    }

    public function getThumbnail800UrlAttribute(): ?string
    {
        return $this->thumbnail_800 ? Storage::url($this->thumbnail_800) : null;
    }

    // ─── Relationships ────────────────────────────────────────────────────────

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploader_id');
    }
}
