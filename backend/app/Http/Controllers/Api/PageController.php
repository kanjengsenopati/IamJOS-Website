<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Page\StorePageRequest;
use App\Http\Requests\Page\UpdatePageRequest;
use App\Models\Page;
use App\Services\PageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PageController extends Controller
{
    public function __construct(private PageService $pageService)
    {
        $this->middleware('permission:pages.view')->only(['index', 'show']);
        $this->middleware('permission:pages.create')->only(['store']);
        $this->middleware('permission:pages.edit')->only(['update']);
        $this->middleware('permission:pages.publish')->only(['publish', 'unpublish']);
        $this->middleware('permission:pages.delete')->only(['destroy']);
    }

    /**
     * List all pages paginated (15 per page), with optional search and status filter.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Page::with('author');

        if ($search = $request->query('search')) {
            $query->where('title', 'like', "%{$search}%");
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $paginated = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data'    => [
                'data' => $paginated->map(fn (Page $page) => $this->formatPage($page, false)),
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
     * Create a new page.
     */
    public function store(StorePageRequest $request): JsonResponse
    {
        $page = $this->pageService->create(
            $request->validated(),
            auth('api')->id()
        );

        $page->load('author');

        return response()->json([
            'success' => true,
            'data'    => $this->formatPage($page),
        ], 201);
    }

    /**
     * Get a single page with full content.
     */
    public function show(Page $page): JsonResponse
    {
        $page->load('author');

        return response()->json([
            'success' => true,
            'data'    => $this->formatPage($page),
        ]);
    }

    /**
     * Update an existing page.
     */
    public function update(UpdatePageRequest $request, Page $page): JsonResponse
    {
        $page = $this->pageService->update($page, $request->validated());
        $page->load('author');

        return response()->json([
            'success' => true,
            'data'    => $this->formatPage($page),
        ]);
    }

    /**
     * Delete a page.
     */
    public function destroy(Page $page): JsonResponse
    {
        $this->pageService->delete($page);

        return response()->json([
            'success' => true,
            'message' => 'Page deleted.',
        ]);
    }

    /**
     * Publish a page.
     */
    public function publish(Page $page): JsonResponse
    {
        $page = $this->pageService->publish($page);
        $page->load('author');

        return response()->json([
            'success' => true,
            'data'    => $this->formatPage($page),
        ]);
    }

    /**
     * Unpublish a page (revert to draft).
     */
    public function unpublish(Page $page): JsonResponse
    {
        $page = $this->pageService->unpublish($page);
        $page->load('author');

        return response()->json([
            'success' => true,
            'data'    => $this->formatPage($page),
        ]);
    }

    /**
     * Public endpoint — find a published page by slug (no auth required).
     */
    public function showPublic(string $slug): JsonResponse
    {
        $page = Page::published()
            ->where('slug', $slug)
            ->with('author')
            ->first();

        if (! $page) {
            return response()->json([
                'success' => false,
                'message' => 'Page not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $this->formatPage($page),
        ]);
    }

    /**
     * Format a page into a consistent response array.
     *
     * @return array<string, mixed>
     */
    private function formatPage(Page $page, bool $withContent = true): array
    {
        $data = [
            'id'               => $page->id,
            'title'            => $page->title,
            'slug'             => $page->slug,
            'status'           => $page->status,
            'meta_title'       => $page->meta_title,
            'meta_description' => $page->meta_description,
            'author'           => $page->relationLoaded('author') && $page->author
                ? ['id' => $page->author->id, 'name' => $page->author->name]
                : null,
            'published_at'     => $page->published_at,
            'created_at'       => $page->created_at,
            'updated_at'       => $page->updated_at,
        ];

        if ($withContent) {
            $data['content']        = $page->content;
            $data['builder_layout'] = $page->builder_layout;
        }

        return $data;
    }
}
