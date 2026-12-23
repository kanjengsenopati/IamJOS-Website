<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Services\MediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MediaController extends Controller
{
    protected MediaService $mediaService;

    public function __construct(MediaService $mediaService)
    {
        $this->mediaService = $mediaService;
        
        $this->middleware('permission:media.view')->only(['index', 'show']);
        $this->middleware('permission:media.upload')->only(['upload']);
        $this->middleware('permission:media.delete')->only(['destroy']);
    }

    /**
     * List and search media files.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Media::query()->orderBy('id', 'desc');

        // Search by original filename
        if ($search = $request->query('q')) {
            $query->where('original_filename', 'like', "%{$search}%");
        }

        // Filter by file type (image or document)
        if ($type = $request->query('type')) {
            if ($type === 'image') {
                $query->where('mime_type', 'like', 'image/%');
            } elseif ($type === 'document') {
                $query->where('mime_type', 'application/pdf');
            }
        }

        $paginated = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data'    => [
                'data' => $paginated->items(),
                'meta' => [
                    'current_page' => $paginated->currentPage(),
                    'last_page'    => $paginated->lastPage(),
                    'per_page'     => $paginated->perPage(),
                    'total'        => $paginated->total(),
                ],
            ],
        ]);
    }

    /**
     * Upload a new media file.
     */
    public function upload(Request $request): JsonResponse
    {
        // Custom validation
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|max:10240', // 10MB limit in Laravel validation (kilobytes)
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors'  => $validator->errors()
            ], 400); // 400 Bad Request
        }

        try {
            $file = $request->file('file');
            $uploaderId = auth('api')->id();
            
            $media = $this->mediaService->upload($file, $uploaderId);

            return response()->json([
                'success' => true,
                'message' => 'File uploaded successfully.',
                'data'    => $media
            ], 201); // 201 Created
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload media file: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Retrieve single media detail.
     */
    public function show(int $id): JsonResponse
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media file not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $media
        ]);
    }

    /**
     * Publicly serve a media file by ID (supports optional ?size=300|800).
     */
    public function serveFile(Request $request, int $id): StreamedResponse|JsonResponse
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media file not found.',
            ], 404);
        }

        $size = $request->query('size');
        $path = match ($size) {
            '300' => $media->thumbnail_300 ?: $media->file_path,
            '800' => $media->thumbnail_800 ?: $media->file_path,
            default => $media->file_path,
        };

        if (!$path || !Storage::disk('public')->exists($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Stored media file not found.',
            ], 404);
        }

        return Storage::disk('public')->response($path, $media->original_filename, [
            'Content-Type'  => $media->mime_type ?: 'application/octet-stream',
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }

    /**
     * Delete a media file.
     */
    public function destroy(int $id): JsonResponse
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media file not found.'
            ], 404);
        }

        try {
            $this->mediaService->delete($media);

            return response()->json([
                'success' => true,
                'message' => 'Media file deleted.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete media file: ' . $e->getMessage()
            ], 500);
        }
    }
}
