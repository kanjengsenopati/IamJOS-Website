<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tag\StoreTagRequest;
use App\Models\Tag;
use App\Services\TagService;
use Illuminate\Http\JsonResponse;

class TagController extends Controller
{
    public function __construct(private TagService $tagService)
    {
        $this->middleware('permission:taxonomy.view')->only(['index']);
        $this->middleware('permission:taxonomy.create')->only(['store']);
        $this->middleware('permission:taxonomy.delete')->only(['destroy']);
    }

    /**
     * List all tags.
     */
    public function index(): JsonResponse
    {
        $tags = $this->tagService->getAll();

        return response()->json([
            'success' => true,
            'data'    => $tags->map(fn (Tag $tag) => $this->formatTag($tag)),
        ]);
    }

    /**
     * Create a new tag.
     */
    public function store(StoreTagRequest $request): JsonResponse
    {
        $data = $request->validated();

        $tag = $this->tagService->create($data);

        return response()->json([
            'success' => true,
            'data'    => $this->formatTag($tag),
        ], 201);
    }

    /**
     * Delete a tag.
     */
    public function destroy(Tag $tag): JsonResponse
    {
        $deleted = $this->tagService->delete($tag);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete tag that is assigned to posts.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Tag deleted.',
        ]);
    }

    /**
     * Format a tag into a consistent response array.
     *
     * @return array<string, mixed>
     */
    private function formatTag(Tag $tag): array
    {
        return [
            'id'   => $tag->id,
            'name' => $tag->name,
            'slug' => $tag->slug,
        ];
    }
}
