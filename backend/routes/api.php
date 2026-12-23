<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DemoRequestController;
use App\Http\Controllers\Api\DocsController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\HomepageController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\PostController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VersionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ── Public Auth ──────────────────────────────────────────────────────────────
Route::prefix('auth')->name('auth.')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->name('register');
    Route::post('login', [AuthController::class, 'login'])->name('login');
});

// ── Public Read-Only & Submission Endpoints ──────────────────────────────────
Route::prefix('public')->name('public.')->group(function () {
    Route::get('menus/{position}', [MenuController::class, 'byPosition'])->name('menus.by-position');
    Route::get('pages/{slug}', [PageController::class, 'showPublic'])->name('pages.show');
    Route::get('posts', [PostController::class, 'indexPublic'])->name('posts.index');
    Route::get('posts/{type}/{slug}', [PostController::class, 'showPublic'])->name('posts.show');
    Route::get('homepage', [HomepageController::class, 'showPublic'])->name('homepage.show');
    Route::get('settings', [SettingController::class, 'showPublic'])->name('settings.show');
    Route::get('faqs', [FaqController::class, 'indexPublic'])->name('faqs.index');
    Route::post('demo-requests', [DemoRequestController::class, 'storePublic'])->name('demo-requests.store');
    Route::get('versions', [VersionController::class, 'indexPublic'])->name('versions.index');
    Route::get('docs', [DocsController::class, 'hubPublic'])->name('docs.hub');
    Route::get('docs/{version}/{guide}/{page?}', [DocsController::class, 'showPagePublic'])->name('docs.show');
});

// Public media file delivery for frontpage / page builder images
Route::get('media/{media}/file', [MediaController::class, 'serveFile'])
    ->whereNumber('media')
    ->name('media.file');

// ── Protected Routes — Require JWT ───────────────────────────────────────────
Route::middleware('auth:api')->group(function () {

    // Auth (authenticated users only)
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');
        Route::post('refresh', [AuthController::class, 'refresh'])->name('refresh');
        Route::get('me', [AuthController::class, 'me'])->name('me');
    });

    // Dashboard (admin+ roles)
    Route::middleware('role:super_admin|admin|editor|viewer')->group(function () {
        Route::get('dashboard/stats', [DashboardController::class, 'stats'])->name('dashboard.stats');
    });

    // Users (role-based permissions)
    Route::prefix('users')->name('users.')->group(function () {
        // List/view users - admin+ roles
        Route::middleware('role:super_admin|admin')->group(function () {
            Route::get('/', [UserController::class, 'index'])->name('index');
            Route::get('{user}', [UserController::class, 'show'])->name('show');
        });
        
        // Create/update/delete users - super_admin only
        Route::middleware('role:super_admin')->group(function () {
            Route::post('/', [UserController::class, 'store'])->name('store');
            Route::put('{user}', [UserController::class, 'update'])->name('update');
            Route::delete('{user}', [UserController::class, 'destroy'])->name('destroy');
        });
        
        // Assign roles - super_admin + admin
        Route::middleware('role:super_admin|admin')->group(function () {
            Route::patch('{user}/role', [UserController::class, 'assignRole'])->name('assign-role');
        });
    });

    // Menus (admin+ roles)
    Route::middleware('role:super_admin|admin')->group(function () {
        Route::apiResource('menus', MenuController::class);
        Route::post('menus/{menu}/items', [MenuController::class, 'addItem'])->name('menus.items.store');
        Route::put('menus/{menu}/items/reorder', [MenuController::class, 'reorderItems'])->name('menus.items.reorder');
        Route::put('menus/{menu}/items/{item}', [MenuController::class, 'updateItem'])->name('menus.items.update');
        Route::delete('menus/{menu}/items/{item}', [MenuController::class, 'deleteItem'])->name('menus.items.destroy');
        Route::put('menus/{menu}/assign-position', [MenuController::class, 'assignPosition'])->name('menus.assign-position');
    });

    // Pages (editor+ roles)
    Route::middleware('role:super_admin|admin|editor')->group(function () {
        Route::apiResource('pages', PageController::class);
        Route::patch('pages/{page}/publish', [PageController::class, 'publish'])->name('pages.publish');
        Route::patch('pages/{page}/unpublish', [PageController::class, 'unpublish'])->name('pages.unpublish');
    });

    // Posts (editor+ roles)
    Route::middleware('role:super_admin|admin|editor')->group(function () {
        Route::apiResource('posts', PostController::class);
        Route::patch('posts/{post}/publish', [PostController::class, 'publish'])->name('posts.publish');
        Route::patch('posts/{post}/unpublish', [PostController::class, 'unpublish'])->name('posts.unpublish');
        
        // Categories and Tags (editor+ for list/create/update; admin+ for delete)
        Route::apiResource('categories', CategoryController::class)->except(['show', 'destroy']);
        Route::apiResource('tags', TagController::class)->except(['show', 'destroy']);
    });

    // Categories and Tags Delete (admin+ roles)
    Route::middleware('role:super_admin|admin')->group(function () {
        Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
        Route::delete('tags/{tag}', [TagController::class, 'destroy'])->name('tags.destroy');
    });

    // Media (editor+ roles)
    Route::middleware('role:super_admin|admin|editor')->group(function () {
        Route::get('media', [MediaController::class, 'index'])->name('media.index');
        Route::post('media', [MediaController::class, 'upload'])->name('media.upload');
        Route::get('media/{media}', [MediaController::class, 'show'])->name('media.show');
        Route::delete('media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');
    });

    // Homepage (admin+ roles)
    Route::middleware('role:super_admin|admin')->group(function () {
        Route::get('homepage', [HomepageController::class, 'show'])->name('homepage.show');
        Route::put('homepage', [HomepageController::class, 'update'])->name('homepage.update');
    });

    // Settings (super_admin only)
    Route::middleware('role:super_admin')->group(function () {
        Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
        Route::put('settings', [SettingController::class, 'update'])->name('settings.update');
    });

    // FAQs (editor+ roles)
    Route::middleware('role:super_admin|admin|editor')->group(function () {
        Route::put('faqs/reorder', [FaqController::class, 'reorder'])->name('faqs.reorder');
        Route::apiResource('faqs', FaqController::class);
    });

    // Demo Requests Inbox (editor+ roles)
    Route::middleware('role:super_admin|admin|editor')->group(function () {
        Route::get('demo-requests', [DemoRequestController::class, 'index'])->name('demo-requests.index');
        Route::patch('demo-requests/{demoRequest}', [DemoRequestController::class, 'update'])->name('demo-requests.update');
        Route::delete('demo-requests/{demoRequest}', [DemoRequestController::class, 'destroy'])->name('demo-requests.destroy');
    });

    // Product Versions & Documentation (editor+ roles)
    Route::middleware('role:super_admin|admin|editor')->group(function () {
        Route::get('versions', [VersionController::class, 'index'])->name('versions.index');
        Route::post('versions', [VersionController::class, 'store'])->name('versions.store');
        Route::put('versions/{version}', [VersionController::class, 'update'])->name('versions.update');
        Route::delete('versions/{version}', [VersionController::class, 'destroy'])->name('versions.destroy');
        Route::post('versions/{version}/clone-docs', [VersionController::class, 'cloneDocs'])->name('versions.clone-docs');

        Route::get('doc-guides', [DocsController::class, 'indexGuides'])->name('doc-guides.index');
        Route::post('doc-guides', [DocsController::class, 'storeGuide'])->name('doc-guides.store');
        Route::put('doc-guides/{docGuide}', [DocsController::class, 'updateGuide'])->name('doc-guides.update');
        Route::delete('doc-guides/{docGuide}', [DocsController::class, 'destroyGuide'])->name('doc-guides.destroy');

        Route::post('doc-pages', [DocsController::class, 'storePage'])->name('doc-pages.store');
        Route::put('doc-pages/{docPage}', [DocsController::class, 'updatePage'])->name('doc-pages.update');
        Route::delete('doc-pages/{docPage}', [DocsController::class, 'destroyPage'])->name('doc-pages.destroy');
    });
});
