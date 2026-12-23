<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_versions', function (Blueprint $table) {
            $table->id();
            $table->string('version', 40)->unique();
            $table->string('label', 120);
            $table->string('status', 20)->default('current'); // current, lts, beta, legacy
            $table->boolean('is_default')->default(false);
            $table->date('released_at')->nullable();
            $table->text('summary_id')->nullable();
            $table->text('summary_en')->nullable();
            $table->longText('changelog_id')->nullable();
            $table->longText('changelog_en')->nullable();
            $table->string('download_url')->nullable();
            $table->string('upgrade_guide_url')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_versions');
    }
};
