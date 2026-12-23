<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Models\Category;
use App\Services\CategoryService;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function __construct(private CategoryService $categoryService)
    {
        $this->middleware('permission:taxonomy.view')->only(['index']);
        $this->middleware('permission:taxonomy.create')->only(['store']);
        $this->middleware('permission:taxonomy.delete')->only(['destroy']);
    }

    /**
     * List all categories.
     */
    public function index(): JsonResponse
    {
        $categories = $this->categoryService->getAll();

        return response()->json([
            'success' => true,
            'data'    => $categories->map(fn (Category $category) => $this->formatCategory($category)),
        ]);
    }

    /**
     * Create a new category.
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $data = $request->validated();

        $category = $this->categoryService->create($data);

        return response()->json([
            'success' => true,
            'data'    => $this->formatCategory($category),
        ], 201);
    }

    /**
     * Delete a category.
     */
    public function destroy(Category $category): JsonResponse
    {
        $deleted = $this->categoryService->delete($category);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete category that is assigned to posts.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Category deleted.',
        ]);
    }

    /**
     * Format a category into a consistent response array.
     *
     * @return array<string, mixed>
     */
    private function formatCategory(Category $category): array
    {
        return [
            'id'   => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
        ];
    }
}
