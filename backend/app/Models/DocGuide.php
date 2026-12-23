<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DocGuide extends Model
{
    protected $fillable = [
        'version_id',
        'slug',
        'role_badge_id',
        'role_badge_en',
        'title_id',
        'title_en',
        'description_id',
        'description_en',
        'sort_order',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function version(): BelongsTo
    {
        return $this->belongsTo(ProductVersion::class, 'version_id');
    }

    public function pages(): HasMany
    {
        return $this->hasMany(DocPage::class, 'guide_id')->orderBy('sort_order')->orderBy('id');
    }
}
