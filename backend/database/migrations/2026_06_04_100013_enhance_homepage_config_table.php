<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('homepage_config', function (Blueprint $table) {
            $table->string('hero_eyebrow', 255)->nullable()->after('id');
            $table->string('hero_secondary_cta_label', 100)->nullable()->after('hero_cta_url');
            $table->string('hero_secondary_cta_url', 500)->nullable()->after('hero_secondary_cta_label');
            $table->string('hero_bg_preset', 50)->nullable()->default('dark_blueprint')->after('hero_secondary_cta_url');
            $table->string('hero_bg_image_url', 500)->nullable()->after('hero_bg_image_id');
            $table->unsignedSmallInteger('hero_grid_opacity')->nullable()->default(65)->after('hero_bg_image_url');
            $table->unsignedSmallInteger('hero_overlay_opacity')->nullable()->default(72)->after('hero_grid_opacity');
            $table->boolean('hero_show_focus_panel')->default(true)->after('hero_overlay_opacity');
            $table->string('hero_text_animation', 50)->nullable()->default('fade_up')->after('hero_show_focus_panel');
            $table->string('hero_text_animation_speed', 20)->nullable()->default('normal')->after('hero_text_animation');
            $table->json('sections_config')->nullable()->after('builder_layout');
        });
    }

    public function down(): void
    {
        Schema::table('homepage_config', function (Blueprint $table) {
            $table->dropColumn([
                'hero_eyebrow',
                'hero_secondary_cta_label',
                'hero_secondary_cta_url',
                'hero_bg_preset',
                'hero_bg_image_url',
                'hero_grid_opacity',
                'hero_overlay_opacity',
                'hero_show_focus_panel',
                'hero_text_animation',
                'hero_text_animation_speed',
                'sections_config',
            ]);
        });
    }
};
