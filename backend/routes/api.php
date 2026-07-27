<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SellerDashboardController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\ShopController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\NotificationController; // Added missing import

Route::prefix('v1')->group(function () {
    // Public Routes
    Route::post('/auth/register/seller', [AuthController::class, 'registerSeller']);
    Route::post('/auth/register/buyer', [AuthController::class, 'registerBuyer']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::get('/categories', [ProductController::class, 'categories']);

    // Protected Routes (Sanctum Authenticated)
    Route::middleware('auth:sanctum')->group(function () {
        // Auth Management
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Seller Dashboard
        Route::get('/seller/dashboard/stats', [SellerDashboardController::class, 'stats']);

        // Products Module
        Route::get('/seller/products', [ProductController::class, 'index']);
        Route::post('/seller/products', [ProductController::class, 'store']);
        Route::delete('/seller/products/{id}', [ProductController::class, 'destroy']);

        // Inventory Management
        Route::get('/seller/inventory', [InventoryController::class, 'index']);
        Route::patch('/seller/inventory/{id}', [InventoryController::class, 'updateQuantity']);

        // Notifications
        Route::get('/seller/notifications', [NotificationController::class, 'index']);
        Route::patch('/seller/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::patch('/seller/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

        // Analytics
        Route::get('/seller/analytics/summary', [AnalyticsController::class, 'summary']);

        // Shop Profile Settings
        Route::get('/seller/shop', [ShopController::class, 'show']);
        Route::post('/seller/shop', [ShopController::class, 'update']);

        // Payout & Security Settings
        Route::get('/seller/settings/payout', [SettingsController::class, 'getPayout']);
        Route::put('/seller/settings/payout', [SettingsController::class, 'updatePayout']);
        Route::put('/seller/settings/password', [SettingsController::class, 'updatePassword']);

        // Reviews
        Route::get('/seller/reviews', [ReviewController::class, 'index']);
        Route::post('/seller/reviews/{id}/reply', [ReviewController::class, 'reply']);
    });
});
