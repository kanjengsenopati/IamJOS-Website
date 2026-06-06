<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    public function __construct(private AuthService $authService) {}

    /**
     * POST /api/auth/register
     *
     * Register a new user and return a JWT token.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $result = $this->authService->register($request->validated());
        $user   = $result['user']->load('roles');

        return response()->json([
            'success' => true,
            'message' => 'User registered successfully.',
            'data'    => [
                'user'       => $this->formatUser($user),
                'token'      => $result['token'],
                'expires_in' => auth('api')->factory()->getTTL() * 60,
            ],
        ], 201);
    }

    /**
     * POST /api/auth/login
     *
     * Authenticate a user and return a JWT token.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->login(
            $request->validated('email'),
            $request->validated('password'),
        );
        $user = $result['user']->load('roles');

        return response()->json([
            'success' => true,
            'message' => 'Login successful.',
            'data'    => [
                'user'       => $this->formatUser($user),
                'token'      => $result['token'],
                'expires_in' => $result['expires_in'],
            ],
        ]);
    }

    /**
     * POST /api/auth/logout  (protected)
     *
     * Invalidate the current JWT token.
     */
    public function logout(): JsonResponse
    {
        $this->authService->logout();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
            'data'    => null,
        ]);
    }

    /**
     * POST /api/auth/refresh  (protected)
     *
     * Refresh the current JWT token.
     */
    public function refresh(): JsonResponse
    {
        $result = $this->authService->refresh();

        return response()->json([
            'success' => true,
            'message' => 'Token refreshed.',
            'data'    => [
                'token' => $result['token'],
            ],
        ]);
    }

    /**
     * GET /api/auth/me  (protected)
     *
     * Return the currently authenticated user.
     */
    public function me(): JsonResponse
    {
        $user = $this->authService->me()->load('roles');

        return response()->json([
            'success' => true,
            'message' => 'Authenticated user.',
            'data'    => [
                'user' => $this->formatUser($user),
            ],
        ]);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    /**
     * Format a user for JSON responses.
     *
     * @param  \App\Models\User  $user
     * @return array<string, mixed>
     */
    private function formatUser(\App\Models\User $user): array
    {
        return [
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'is_active'  => $user->is_active,
            'roles'      => $user->roles->pluck('name'),
            'created_at' => $user->created_at,
        ];
    }
}
