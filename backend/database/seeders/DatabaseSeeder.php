<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
        ]);

        // Ensure a default homepage config row exists
        if (\App\Models\HomepageConfig::count() === 0) {
            \App\Models\HomepageConfig::create([
                'hero_title'             => 'Welcome to Our Site',
                'hero_subtitle'          => 'A modern, powerful content management system.',
                'hero_cta_label'         => 'Get Started',
                'hero_cta_url'           => '/contact',
                'feature_block_1_enabled' => true,
                'feature_block_1_title'  => 'Easy to Use',
                'feature_block_1_desc'   => 'Manage your content with a simple, intuitive interface.',
                'feature_block_2_enabled' => true,
                'feature_block_2_title'  => 'Powerful Features',
                'feature_block_2_desc'   => 'Everything you need to run a modern website.',
                'feature_block_3_enabled' => true,
                'feature_block_3_title'  => 'Fully Customizable',
                'feature_block_3_desc'   => 'Tailor every aspect of your site to your needs.',
                'updated_at'             => now(),
            ]);
        }
    }
}
