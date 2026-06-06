<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $table = 'settings';

    /**
     * Settings only have updated_at (set manually on change).
     */
    public $timestamps = false;

    protected $fillable = [
        'key',
        'value',
    ];

    // ─── Static helpers ───────────────────────────────────────────────────────

    /**
     * Get a setting value by key, returning $default if not found.
     */
    public static function getValue(string $key, mixed $default = null): mixed
    {
        return static::where('key', $key)->value('value') ?? $default;
    }

    /**
     * Set (insert or update) a setting value by key.
     */
    public static function setValue(string $key, string $value): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
    }
}
