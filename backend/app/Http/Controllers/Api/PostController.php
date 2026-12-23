<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Post\StorePostRequest;
use App\Http\Requests\Post\UpdatePostRequest;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function __construct(private PostService $postService)
    {
        $this->middleware('permission:posts.view')->only(['index', 'show']);
        $this->middleware('permission:posts.create')->only(['store']);
        $this->middleware('permission:posts.edit')->only(['update']);
        $this->middleware('permission:posts.publish')->only(['publish', 'unpublish']);
        $this->middleware('permission:posts.delete')->only(['destroy']);
    }

    /**
     * List all posts paginated (15 per page), with optional search, type, and status filter.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Post::with(['author', 'featuredImage', 'categories', 'tags']);

        if ($search = $request->query('search')) {
            $query->where('title', 'like', "%{$search}%");
        }

        if ($type = $request->query('type')) {
            $query->ofType($type);
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $paginated = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data'    => [
                'data' => $paginated->map(fn (Post $post) => $this->formatPost($post, false)),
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
     * Create a new post.
     */
    public function store(StorePostRequest $request): JsonResponse
    {
        $data = $request->validated();
        
        // Extract category and tag IDs for separate attachment
        $categoryIds = $data['category_ids'] ?? [];
        $tagIds = $data['tag_ids'] ?? [];
        unset($data['category_ids'], $data['tag_ids']);

        $post = $this->postService->create($data, auth('api')->id());

        // Attach categories and tags
        if (!empty($categoryIds)) {
            $this->postService->attachCategories($post, $categoryIds);
        }
        if (!empty($tagIds)) {
            $this->postService->attachTags($post, $tagIds);
        }

        $post->load(['author', 'featuredImage', 'categories', 'tags']);

        return response()->json([
            'success' => true,
            'data'    => $this->formatPost($post),
        ], 201);
    }

    /**
     * Get a single post with full content.
     */
    public function show(Post $post): JsonResponse
    {
        $post->load(['author', 'featuredImage', 'categories', 'tags']);

        return response()->json([
            'success' => true,
            'data'    => $this->formatPost($post),
        ]);
    }

    /**
     * Update an existing post.
     */
    public function update(UpdatePostRequest $request, Post $post): JsonResponse
    {
        $data = $request->validated();
        
        // Extract category and tag IDs for separate attachment
        $categoryIds = $data['category_ids'] ?? null;
        $tagIds = $data['tag_ids'] ?? null;
        unset($data['category_ids'], $data['tag_ids']);

        $post = $this->postService->update($post, $data);

        // Attach categories and tags if provided
        if ($categoryIds !== null) {
            $this->postService->attachCategories($post, $categoryIds);
        }
        if ($tagIds !== null) {
            $this->postService->attachTags($post, $tagIds);
        }

        $post->load(['author', 'featuredImage', 'categories', 'tags']);

        return response()->json([
            'success' => true,
            'data'    => $this->formatPost($post),
        ]);
    }

    /**
     * Delete a post.
     */
    public function destroy(Post $post): JsonResponse
    {
        $this->postService->delete($post);

        return response()->json([
            'success' => true,
            'message' => 'Post deleted.',
        ]);
    }

    /**
     * Publish a post.
     */
    public function publish(Post $post): JsonResponse
    {
        $updatedPost = $this->postService->publish($post);
        $updatedPost->load(['author', 'featuredImage', 'categories', 'tags']);

        return response()->json([
            'success' => true,
            'data'    => $this->formatPost($updatedPost),
        ]);
    }

    /**
     * Unpublish a post (revert to draft).
     */
    public function unpublish(Post $post): JsonResponse
    {
        $updatedPost = $this->postService->unpublish($post);
        $updatedPost->load(['author', 'featuredImage', 'categories', 'tags']);

        return response()->json([
            'success' => true,
            'data'    => $this->formatPost($updatedPost),
        ]);
    }

    /**
     * Public endpoint — list published posts by type, category, tag, or search with pagination.
     */
    public function indexPublic(Request $request): JsonResponse
    {
        $query = Post::published()->with(['author', 'featuredImage', 'categories', 'tags']);

        if ($type = $request->query('type')) {
            $query->ofType($type);
        }

        if ($category = $request->query('category')) {
            $query->whereHas('categories', fn ($q) => $q->where('slug', $category));
        }

        if ($tag = $request->query('tag')) {
            $query->whereHas('tags', fn ($q) => $q->where('slug', $tag));
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%")
                    ->orWhere('meta_description', 'like', "%{$search}%");
            });
        }

        $perPage = min(50, max(1, (int) $request->query('per_page', 10)));
        $paginated = $query->orderBy('published_at', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => [
                'data' => $paginated->map(fn (Post $post) => $this->formatPost($post, false)),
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
     * Public endpoint — find a published post by type and slug (no auth required).
     */
    public function showPublic(string $type, string $slug): JsonResponse
    {
        $post = Post::published()
            ->ofType($type)
            ->where('slug', $slug)
            ->with(['author', 'featuredImage', 'categories', 'tags'])
            ->first();

        if (! $post) {
            return response()->json([
                'success' => false,
                'message' => 'Post not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $this->formatPost($post),
        ]);
    }

    /**
     * Format a post into a consistent response array.
     *
     * @return array<string, mixed>
     */
    private function formatPost(Post $post, bool $withContent = true): array
    {
        $data = [
            'id'               => $post->id,
            'type'             => $post->type,
            'title'            => $post->title,
            'slug'             => $post->slug,
            'excerpt'          => $post->excerpt,
            'status'           => $post->status,
            'meta_title'       => $post->meta_title,
            'meta_description' => $post->meta_description,
            'author'           => $post->relationLoaded('author') && $post->author
                ? ['id' => $post->author->id, 'name' => $post->author->name]
                : null,
            'featured_image'   => $post->relationLoaded('featuredImage') && $post->featuredImage
                ? [
                    'id'                => $post->featuredImage->id,
                    'original_filename' => $post->featuredImage->original_filename,
                    'file_path'         => $post->featuredImage->file_path,
                    'file_url'          => $post->featuredImage->file_url,
                    'thumbnail_300'     => $post->featuredImage->thumbnail_300,
                    'thumbnail_800'     => $post->featuredImage->thumbnail_800,
                ]
                : null,
            'categories'       => $post->relationLoaded('categories')
                ? $post->categories->map(fn ($cat) => ['id' => $cat->id, 'name' => $cat->name, 'slug' => $cat->slug])
                : [],
            'tags'             => $post->relationLoaded('tags')
                ? $post->tags->map(fn ($tag) => ['id' => $tag->id, 'name' => $tag->name, 'slug' => $tag->slug])
                : [],
            'event_start_date' => $post->event_start_date,
            'event_end_date'   => $post->event_end_date,
            'event_location'   => $post->event_location,
            'published_at'     => $post->published_at,
            'created_at'       => $post->created_at,
            'updated_at'       => $post->updated_at,
        ];

        if ($withContent) {
            $data['content'] = $post->content;
        }

        return $data;
    }
}
