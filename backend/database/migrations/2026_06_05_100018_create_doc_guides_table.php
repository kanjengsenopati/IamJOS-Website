<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doc_guides', function (Blueprint $table) {
            $table->id();
            $table->foreignId('version_id')->constrained('product_versions')->cascadeOnDelete();
            $table->string('slug', 120);
            $table->string('role_badge_id', 80)->nullable();
            $table->string('role_badge_en', 80)->nullable();
            $table->string('title_id', 200);
            $table->string('title_en', 200)->nullable();
            $table->text('description_id')->nullable();
            $table->text('description_en')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->unique(['version_id', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doc_guides');
    }
};
