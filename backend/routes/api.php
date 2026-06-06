<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\HomepageController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\PostController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\UserController;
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

// ── Public Read-Only Endpoints ────────────────────────────────────────────────
Route::prefix('public')->name('public.')->group(function () {
    Route::get('menus/{position}', [MenuController::class, 'byPosition'])->name('menus.by-position');
    Route::get('pages/{slug}', [PageController::class, 'showPublic'])->name('pages.show');
    Route::get('posts', [PostController::class, 'indexPublic'])->name('posts.index');
    Route::get('posts/{type}/{slug}', [PostController::class, 'showPublic'])->name('posts.show');
    Route::get('homepage', [HomepageController::class, 'showPublic'])->name('homepage.show');
    Route::get('faqs', [App\Http\Controllers\Api\FaqController::class, 'indexPublic'])->name('faqs.index');
});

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
    Route::middleware('role:super_admin|admin|editor')->group(function () {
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
        
        // Categories and Tags
        Route::apiResource('categories', CategoryController::class)->except(['show']);
        Route::apiResource('tags', TagController::class)->except(['show']);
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
        Route::apiResource('faqs', App\Http\Controllers\Api\FaqController::class);
        Route::put('faqs/reorder', [App\Http\Controllers\Api\FaqController::class, 'reorder'])->name('faqs.reorder');
    });
});
