<?php

namespace Database\Factories;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class MediaFactory extends Factory
{
    protected $model = Media::class;

    public function definition(): array
    {
        $filename = $this->faker->word . '.' . $this->faker->randomElement(['jpg', 'png', 'pdf', 'webp']);
        
        return [
            'original_filename' => $filename,
            'file_path' => 'media/' . $this->faker->year . '/' . $this->faker->month . '/' . $filename,
            'thumbnail_300' => $this->faker->randomElement(['jpg', 'png', 'webp']) ? 
                'media/thumbnails/300x300/' . $filename : null,
            'thumbnail_800' => $this->faker->randomElement(['jpg', 'png', 'webp']) ? 
                'media/thumbnails/800x600/' . $filename : null,
            'file_size' => $this->faker->numberBetween(1024, 10485760), // 1KB to 10MB
            'mime_type' => $this->faker->randomElement([
                'image/jpeg', 
                'image/png', 
                'image/webp', 
                'image/svg+xml', 
                'application/pdf'
            ]),
            'uploader_id' => User::factory(),
        ];
    }

    public function image(): Factory
    {
        return $this->state(function (array $attributes) {
            $extension = $this->faker->randomElement(['jpg', 'png', 'webp']);
            $filename = $this->faker->word . '.' . $extension;
            
            return [
                'original_filename' => $filename,
                'file_path' => 'media/' . $this->faker->year . '/' . $this->faker->month . '/' . $filename,
                'thumbnail_300' => 'media/thumbnails/300x300/' . $filename,
                'thumbnail_800' => 'media/thumbnails/800x600/' . $filename,
                'mime_type' => $this->faker->randomElement(['image/jpeg', 'image/png', 'image/webp']),
            ];
        });
    }

    public function pdf(): Factory
    {
        return $this->state(function (array $attributes) {
            $filename = $this->faker->word . '.pdf';
            
            return [
                'original_filename' => $filename,
                'file_path' => 'media/' . $this->faker->year . '/' . $this->faker->month . '/' . $filename,
                'thumbnail_300' => null,
                'thumbnail_800' => null,
                'mime_type' => 'application/pdf',
            ];
        });
    }
}