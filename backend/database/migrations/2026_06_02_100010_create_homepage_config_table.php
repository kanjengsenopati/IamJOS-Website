<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('homepage_config', function (Blueprint $table) {
            $table->id();
            $table->string('hero_title', 255)->nullable();
            $table->string('hero_subtitle', 500)->nullable();
            $table->string('hero_cta_label', 100)->nullable();
            $table->string('hero_cta_url', 500)->nullable();
            $table->foreignId('hero_bg_image_id')->nullable()->constrained('media')->nullOnDelete();

            $table->boolean('feature_block_1_enabled')->default(false);
            $table->foreignId('feature_block_1_icon_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('feature_block_1_title', 255)->nullable();
            $table->text('feature_block_1_desc')->nullable();

            $table->boolean('feature_block_2_enabled')->default(false);
            $table->foreignId('feature_block_2_icon_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('feature_block_2_title', 255)->nullable();
            $table->text('feature_block_2_desc')->nullable();

            $table->boolean('feature_block_3_enabled')->default(false);
            $table->foreignId('feature_block_3_icon_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('feature_block_3_title', 255)->nullable();
            $table->text('feature_block_3_desc')->nullable();

            $table->json('builder_layout')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('homepage_config');
    }
};
