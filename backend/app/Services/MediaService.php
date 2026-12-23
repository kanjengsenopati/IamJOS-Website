<?php

namespace App\Services;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaService
{
    /**
     * Upload and store a media file.
     *
     * @throws \InvalidArgumentException
     */
    public function upload(UploadedFile $file, int $uploaderId): Media
    {
        // 1. Validate size
        $size = $file->getSize(); // in bytes
        if ($size > 10 * 1024 * 1024) { // 10MB
            throw new \InvalidArgumentException('File exceeds maximum size of 10MB.');
        }

        // 2. Validate MIME type
        $mime = $file->getMimeType();
        $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf'];
        if (!in_array($mime, $allowedMimes)) {
            throw new \InvalidArgumentException('Invalid file type. Allowed types: JPEG, PNG, WebP, SVG, PDF.');
        }

        // 2b. Reject potentially unsafe SVG content (XSS protection)
        if ($mime === 'image/svg+xml') {
            $svgContent = @file_get_contents($file->getRealPath());
            if ($svgContent === false || preg_match('/<\s*(script|foreignObject)\b|\bon[a-z]+\s*=|javascript\s*:/i', $svgContent)) {
                throw new \InvalidArgumentException('SVG file contains disallowed active content.');
            }
        }

        // 3. Store original file
        $originalFilename = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        if (empty($extension)) {
            $extension = $file->guessExtension() ?? 'bin';
        }
        $baseName = pathinfo($originalFilename, PATHINFO_FILENAME);
        $cleanName = Str::slug($baseName) . '_' . time() . '.' . $extension;
        
        $path = $file->storeAs('media', $cleanName, 'public');
        if (!$path) {
            throw new \RuntimeException('Failed to store uploaded file.');
        }
        
        $thumbnail300 = null;
        $thumbnail800 = null;

        // 4. Generate thumbnails if image
        if (in_array($mime, ['image/jpeg', 'image/png', 'image/webp'])) {
            $thumbnail300 = $this->generateThumbnail($path, 300, 300);
            $thumbnail800 = $this->generateThumbnail($path, 800, 600);
        }

        // 5. Create database record
        return Media::create([
            'original_filename' => $originalFilename,
            'file_path' => $path,
            'thumbnail_300' => $thumbnail300,
            'thumbnail_800' => $thumbnail800,
            'file_size' => $size,
            'mime_type' => $mime,
            'uploader_id' => $uploaderId,
            'created_at' => now(),
        ]);
    }

    /**
     * Generate a thumbnail image using GD.
     */
    private function generateThumbnail(string $originalPath, int $width, int $height): ?string
    {
        $disk = Storage::disk('public');
        if (!$disk->exists($originalPath)) {
            return null;
        }

        $absolutePath = storage_path('app/public/' . $originalPath);
        
        // Target directories setup
        $thumbDir = 'media/thumbnails/' . $width . 'x' . $height;
        $thumbDirAbs = storage_path('app/public/' . $thumbDir);
        if (!file_exists($thumbDirAbs)) {
            @mkdir($thumbDirAbs, 0755, true);
        }

        $filename = basename($originalPath);
        $thumbRelativePath = $thumbDir . '/' . $filename;
        $thumbAbsolutePath = $thumbDirAbs . '/' . $filename;

        // Get original dimensions & type
        $info = @getimagesize($absolutePath);
        if (!$info) {
            return null;
        }

        list($origWidth, $origHeight, $imageType) = $info;

        // Create image from file
        switch ($imageType) {
            case IMAGETYPE_JPEG:
                $source = @imagecreatefromjpeg($absolutePath);
                break;
            case IMAGETYPE_PNG:
                $source = @imagecreatefrompng($absolutePath);
                break;
            case IMAGETYPE_WEBP:
                if (function_exists('imagecreatefromwebp')) {
                    $source = @imagecreatefromwebp($absolutePath);
                } else {
                    $source = false;
                }
                break;
            default:
                return null;
        }

        if (!$source) {
            return null;
        }

        // Calculate aspect-ratio preserved dimensions
        $ratio = $origWidth / $origHeight;
        $targetRatio = $width / $height;

        if ($ratio > $targetRatio) {
            $newWidth = $width;
            $newHeight = (int)max(1, $width / $ratio);
        } else {
            $newHeight = $height;
            $newWidth = (int)max(1, $height * $ratio);
        }

        // Create new image container
        $thumb = imagecreatetruecolor($newWidth, $newHeight);
        if (!$thumb) {
            imagedestroy($source);
            return null;
        }

        // Preserve transparency for PNG / WebP
        if ($imageType === IMAGETYPE_PNG || $imageType === IMAGETYPE_WEBP) {
            imagealphablending($thumb, false);
            imagesavealpha($thumb, true);
        }

        // Resample
        imagecopyresampled($thumb, $source, 0, 0, 0, 0, $newWidth, $newHeight, $origWidth, $origHeight);

        // Save thumbnail based on type
        $saved = false;
        switch ($imageType) {
            case IMAGETYPE_JPEG:
                $saved = @imagejpeg($thumb, $thumbAbsolutePath, 85);
                break;
            case IMAGETYPE_PNG:
                $saved = @imagepng($thumb, $thumbAbsolutePath);
                break;
            case IMAGETYPE_WEBP:
                if (function_exists('imagewebp')) {
                    $saved = @imagewebp($thumb, $thumbAbsolutePath, 85);
                }
                break;
        }

        // Free memory
        imagedestroy($source);
        imagedestroy($thumb);

        return $saved ? $thumbRelativePath : null;
    }

    /**
     * Delete a media file and its database record.
     */
    public function delete(Media $media): void
    {
        $disk = Storage::disk('public');

        // Delete original file
        if ($disk->exists($media->file_path)) {
            $disk->delete($media->file_path);
        }

        // Delete thumbnails
        if ($media->thumbnail_300 && $disk->exists($media->thumbnail_300)) {
            $disk->delete($media->thumbnail_300);
        }

        if ($media->thumbnail_800 && $disk->exists($media->thumbnail_800)) {
            $disk->delete($media->thumbnail_800);
        }

        // Delete from database
        $media->delete();
    }
}
