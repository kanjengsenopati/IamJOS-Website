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
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('original_filename', 255);
            $table->string('file_path', 500);
            $table->string('thumbnail_300', 500)->nullable();
            $table->string('thumbnail_800', 500)->nullable();
            $table->bigInteger('file_size');
            $table->string('mime_type', 100);
            $table->foreignId('uploader_id')->constrained('users')->cascadeOnDelete();
            $table->timestamp('created_at')->nullable();

            $table->index('mime_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
