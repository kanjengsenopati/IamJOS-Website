<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doc_pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('guide_id')->constrained('doc_guides')->cascadeOnDelete();
            $table->string('slug', 160);
            $table->string('title_id', 240);
            $table->string('title_en', 240)->nullable();
            $table->longText('content_id')->nullable();
            $table->longText('content_en')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->unique(['guide_id', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doc_pages');
    }
};
