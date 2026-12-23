<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class PostThumbnailsSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->orderBy('id')->first();

        $mapping = [
            'infrastruktur-terstruktur-untuk-pengelola-jurnal' => [
                'file' => 'posts/blog-journal-infrastructure.jpg',
                'name' => 'blog-journal-infrastructure.jpg',
            ],
            'prinsip-pemisahan-peran-kantor-editorial' => [
                'file' => 'posts/blog-editorial-governance.jpg',
                'name' => 'blog-editorial-governance.jpg',
            ],
            'pembaruan-portal-profil-iamjos-scientific-minimalism' => [
                'file' => 'posts/news-scientific-minimalism.jpg',
                'name' => 'news-scientific-minimalism.jpg',
            ],
            'standarisasi-dokumentasi-strategi-iamjos' => [
                'file' => 'posts/news-product-documentation.jpg',
                'name' => 'news-product-documentation.jpg',
            ],
            'sesi-pengenalan-arsitektur-iamjos' => [
                'file' => 'posts/event-architecture-session.jpg',
                'name' => 'event-architecture-session.jpg',
            ],
            'klinik-tata-kelola-metadata-editorial' => [
                'file' => 'posts/event-metadata-clinic.jpg',
                'name' => 'event-metadata-clinic.jpg',
            ],
        ];

        $disk = Storage::disk('public');

        foreach ($mapping as $slug => $meta) {
            $filePath = $meta['file'];
            $fileSize = $disk->exists($filePath) ? (int) $disk->size($filePath) : 0;

            $media = Media::updateOrCreate(
                ['file_path' => $filePath],
                [
                    'original_filename' => $meta['name'],
                    'thumbnail_300'     => $filePath,
                    'thumbnail_800'     => $filePath,
                    'file_size'         => $fileSize,
                    'mime_type'         => 'image/jpeg',
                    'uploader_id'       => $admin?->id,
                    'created_at'        => now(),
                ],
            );

            $post = Post::where('slug', $slug)->first();
            if ($post && !$post->featured_image_id) {
                $post->featured_image_id = $media->id;
                $post->save();
            }
        }
    }
}
