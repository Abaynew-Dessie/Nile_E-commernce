<?php

use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\SellerDashboardController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\ShopController;
use App\Http\Controllers\Api\StorefrontController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public storefront
    Route::middleware('throttle:10,1')->group(function () {
        Route::post('/auth/register/seller', [AuthController::class, 'registerSeller']);
        Route::post('/auth/register/buyer', [AuthController::class, 'registerBuyer']);
        Route::post('/auth/login', [AuthController::class, 'login']);
    });

    Route::get('/categories', [StorefrontController::class, 'categories']);
    Route::get('/products', [StorefrontController::class, 'products']);
    Route::get('/products/{slug}', [StorefrontController::class, 'product']);
    Route::get('/shops', [StorefrontController::class, 'shops']);
    Route::get('/shops/{id}', [StorefrontController::class, 'shop']);

    // Authenticated buyers and sellers
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/buyer/orders', [CheckoutController::class, 'index']);
        Route::post('/buyer/orders', [CheckoutController::class, 'store'])->middleware('throttle:20,1');
        Route::post('/products/{id}/reviews', [ReviewController::class, 'store'])->middleware('throttle:10,1');
    });

    // Seller-only modules
    Route::middleware(['auth:sanctum', 'seller'])->group(function () {
        Route::get('/seller/dashboard/stats', [SellerDashboardController::class, 'stats']);

        Route::get('/seller/products', [ProductController::class, 'index']);
        Route::post('/seller/products', [ProductController::class, 'store']);
        Route::delete('/seller/products/{id}', [ProductController::class, 'destroy']);

        Route::get('/seller/inventory', [InventoryController::class, 'index']);
        Route::patch('/seller/inventory/{id}', [InventoryController::class, 'updateQuantity']);

        Route::get('/seller/orders', [OrderController::class, 'index']);
        Route::get('/seller/orders/{id}', [OrderController::class, 'show']);
        Route::patch('/seller/orders/{id}/status', [OrderController::class, 'updateStatus']);

        Route::get('/seller/conversations', [MessageController::class, 'conversations']);
        Route::get('/seller/messages/{conversation}', [MessageController::class, 'index']);
        Route::post('/seller/messages', [MessageController::class, 'send']);

        Route::get('/seller/notifications', [NotificationController::class, 'index']);
        Route::patch('/seller/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::patch('/seller/notifications/read-all', [NotificationController::class, 'markAllAsRead']);

        Route::get('/seller/analytics/summary', [AnalyticsController::class, 'summary']);

        Route::get('/seller/shop', [ShopController::class, 'show']);
        Route::post('/seller/shop', [ShopController::class, 'update']);

        Route::get('/seller/settings/payout', [SettingsController::class, 'getPayout']);
        Route::put('/seller/settings/payout', [SettingsController::class, 'updatePayout']);
        Route::put('/seller/settings/password', [SettingsController::class, 'updatePassword']);

        Route::get('/seller/reviews', [ReviewController::class, 'index']);
        Route::post('/seller/reviews/{id}/reply', [ReviewController::class, 'reply']);
    });
});
