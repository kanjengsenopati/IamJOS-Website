<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Homepage\UpdateHomepageRequest;
use App\Services\HomepageService;
use Illuminate\Http\JsonResponse;

class HomepageController extends Controller
{
    public function __construct(private HomepageService $homepageService)
    {
        $this->middleware('permission:homepage.view')->only(['show']);
        $this->middleware('permission:homepage.edit')->only(['update']);
        // showPublic has no middleware — it's in the public route group
    }

    /**
     * GET /api/homepage — admin endpoint, requires homepage.view permission.
     */
    public function show(): JsonResponse
    {
        $config = $this->homepageService->getConfig();

        return response()->json([
            'success' => true,
            'data'    => $config->toArray(),
        ]);
    }

    /**
     * PUT /api/homepage — admin endpoint, requires homepage.edit permission.
     */
    public function update(UpdateHomepageRequest $request): JsonResponse
    {
        $config = $this->homepageService->update($request->validated());

        return response()->json([
            'success' => true,
            'data'    => $config->toArray(),
            'message' => 'Homepage updated.',
        ]);
    }

    /**
     * GET /api/public/homepage — public endpoint, no auth required.
     */
    public function showPublic(): JsonResponse
    {
        $config = $this->homepageService->getConfig();

        return response()->json([
            'success' => true,
            'data'    => $config->toArray(),
        ]);
    }
}
