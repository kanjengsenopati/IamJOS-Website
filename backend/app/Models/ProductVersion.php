<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductVersion extends Model
{
    protected $fillable = [
        'version',
        'label',
        'status',
        'is_default',
        'released_at',
        'summary_id',
        'summary_en',
        'changelog_id',
        'changelog_en',
        'download_url',
        'upgrade_guide_url',
        'sort_order',
        'is_published',
    ];

    protected $casts = [
        'is_default' => 'boolean',
        'is_published' => 'boolean',
        'released_at' => 'date:Y-m-d',
        'sort_order' => 'integer',
    ];

    public function guides(): HasMany
    {
        return $this->hasMany(DocGuide::class, 'version_id')->orderBy('sort_order')->orderBy('id');
    }
}
