<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HomepageConfig extends Model
{
    protected $table = 'homepage_config';

    /**
     * Homepage config is a single-row table; updated_at is set manually.
     */
    public $timestamps = false;

    protected $fillable = [
        'hero_title',
        'hero_subtitle',
        'hero_cta_label',
        'hero_cta_url',
        'hero_bg_image_id',
        'feature_block_1_enabled',
        'feature_block_1_icon_id',
        'feature_block_1_title',
        'feature_block_1_desc',
        'feature_block_2_enabled',
        'feature_block_2_icon_id',
        'feature_block_2_title',
        'feature_block_2_desc',
        'feature_block_3_enabled',
        'feature_block_3_icon_id',
        'feature_block_3_title',
        'feature_block_3_desc',
        'builder_layout',
        'updated_at',
    ];

    protected $casts = [
        'builder_layout'          => 'array',
        'feature_block_1_enabled' => 'boolean',
        'feature_block_2_enabled' => 'boolean',
        'feature_block_3_enabled' => 'boolean',
    ];

    // ─── Single-row helper ────────────────────────────────────────────────────

    /**
     * Returns the first (and only) config row, or a new empty instance.
     */
    public static function getInstance(): static
    {
        return static::first() ?? new static();
    }
}
