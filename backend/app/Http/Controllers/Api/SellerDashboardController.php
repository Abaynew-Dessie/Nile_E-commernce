<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellerDashboardController extends Controller
{
    /**
     * Get aggregate statistics and recent metrics for the logged-in seller's shop
     */
    public function stats(Request $request)
    {
        $user = $request->user();
        $shop = $user->shop;

        if (!$shop) {
            return response()->json(['message' => 'Shop non-existent for this seller.'], 404);
        }

        // Query product counts and low stock count
        $totalProducts = DB::table('products')
            ->where('shop_id', $shop->id)
            ->count();

        $lowStockCount = DB::table('products')
            ->where('shop_id', $shop->id)
            ->where('stock_quantity', '<', 5)
            ->count();

        // Query orders metrics
        $totalOrders = DB::table('orders')
            ->where('shop_id', $shop->id)
            ->count();

        $pendingOrders = DB::table('orders')
            ->where('shop_id', $shop->id)
            ->where('status', 'pending')
            ->count();

        $completedOrders = DB::table('orders')
            ->where('shop_id', $shop->id)
            ->where('status', 'delivered')
            ->count();

        $totalRevenue = DB::table('orders')
            ->where('shop_id', $shop->id)
            ->where('status', '!=', 'cancelled')
            ->sum('total_amount');

        // Recent Orders
        $recentOrders = DB::table('orders')
            ->where('shop_id', $shop->id)
            ->latest()
            ->limit(5)
            ->get();

        // Monthly sales trend data (Last 6 Months)
        $salesTrend = [
            ['month' => 'Feb', 'sales' => 12000],
            ['month' => 'Mar', 'sales' => 19000],
            ['month' => 'Apr', 'sales' => 15000],
            ['month' => 'May', 'sales' => 28000],
            ['month' => 'Jun', 'sales' => 34000],
            ['month' => 'Jul', 'sales' => 48500],
        ];

        return response()->json([
            'summary' => [
                'total_revenue'    => (float) $totalRevenue,
                'total_orders'     => $totalOrders,
                'pending_orders'   => $pendingOrders,
                'completed_orders' => $completedOrders,
                'total_products'   => $totalProducts,
                'low_stock_count'  => $lowStockCount,
            ],
            'sales_trend'   => $salesTrend,
            'recent_orders' => $recentOrders,
        ]);
    }
}
