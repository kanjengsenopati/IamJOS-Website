<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:dashboard.view');
    }

    public function stats(): JsonResponse
    {
        $publishedPostsByType = [];
        foreach (['blog', 'news', 'event'] as $type) {
            $publishedPostsByType[$type] = Post::where('status', 'published')
                ->where('type', $type)
                ->count();
        }

        return response()->json([
            'success' => true,
            'message' => 'Dashboard statistics.',
            'data'    => [
                'published_pages'  => Page::where('status', 'published')->count(),
                'published_posts'  => $publishedPostsByType,
                'total_posts'      => Post::count(),
                'total_media'      => Media::count(),
                'total_users'      => User::where('is_active', true)->count(),
                'draft_pages'      => Page::where('status', 'draft')->count(),
                'draft_posts'      => Post::where('status', 'draft')->count(),
            ],
        ]);
    }
}
