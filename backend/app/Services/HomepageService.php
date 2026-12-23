<?php

namespace App\Services;

use App\Models\HomepageConfig;

class HomepageService
{
    /**
     * Get the current homepage config, creating a default empty row if none exists.
     */
    public function getConfig(): HomepageConfig
    {
        $config = HomepageConfig::first();

        if ($config === null) {
            $config = HomepageConfig::create(['updated_at' => now()])->refresh();
        }

        return $config;
    }

    /**
     * Update (or create) the homepage config.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(array $data): HomepageConfig
    {
        $config = $this->getConfig();

        $data['updated_at'] = now();

        $config->fill($data)->save();

        return $config->fresh();
    }
}
