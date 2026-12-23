<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DocPage extends Model
{
    protected $fillable = [
        'guide_id',
        'slug',
        'title_id',
        'title_en',
        'content_id',
        'content_en',
        'sort_order',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function guide(): BelongsTo
    {
        return $this->belongsTo(DocGuide::class, 'guide_id');
    }
}
