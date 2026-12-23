<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DemoRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DemoRequestController extends Controller
{
    /**
     * POST /api/public/demo-requests — public endpoint for demonstration inquiries.
     */
    public function storePublic(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'institution' => ['required', 'string', 'max:255'],
            'role'        => ['nullable', 'string', 'max:255'],
            'email'       => ['required', 'email', 'max:255'],
            'notes'       => ['nullable', 'string', 'max:2000'],
        ]);

        $demoRequest = DemoRequest::create([
            'name'        => trim($validated['name']),
            'institution' => trim($validated['institution']),
            'role'        => isset($validated['role']) ? trim($validated['role']) : null,
            'email'       => trim($validated['email']),
            'notes'       => isset($validated['notes']) ? trim($validated['notes']) : null,
            'status'      => 'new',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Demonstration request submitted successfully.',
            'data'    => $demoRequest,
        ], 201);
    }

    /**
     * GET /api/demo-requests — admin inbox listing with optional status & search filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = DemoRequest::query()->orderByDesc('created_at');

        if ($status = $request->query('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('institution', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $perPage = min(50, max(5, (int) $request->query('per_page', 15)));
        $paginated = $query->paginate($perPage);

        $counts = [
            'all'       => DemoRequest::count(),
            'new'       => DemoRequest::where('status', 'new')->count(),
            'contacted' => DemoRequest::where('status', 'contacted')->count(),
            'scheduled' => DemoRequest::where('status', 'scheduled')->count(),
            'archived'  => DemoRequest::where('status', 'archived')->count(),
        ];

        return response()->json([
            'success' => true,
            'data'    => [
                'data'   => $paginated->items(),
                'counts' => $counts,
                'meta'   => [
                    'current_page' => $paginated->currentPage(),
                    'last_page'    => $paginated->lastPage(),
                    'per_page'     => $paginated->perPage(),
                    'total'        => $paginated->total(),
                ],
            ],
        ]);
    }

    /**
     * PATCH /api/demo-requests/{demoRequest} — update status or admin notes.
     */
    public function update(Request $request, DemoRequest $demoRequest): JsonResponse
    {
        $validated = $request->validate([
            'status'      => ['sometimes', 'string', 'in:new,contacted,scheduled,archived'],
            'admin_notes' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ]);

        $demoRequest->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Demo request updated.',
            'data'    => $demoRequest->fresh(),
        ]);
    }

    /**
     * DELETE /api/demo-requests/{demoRequest} — delete a demo request.
     */
    public function destroy(DemoRequest $demoRequest): JsonResponse
    {
        $demoRequest->delete();

        return response()->json([
            'success' => true,
            'message' => 'Demo request deleted.',
        ]);
    }
}
