<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;

class SellerDashboardController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();
        $shop = $user->shop;

        if (! $shop) {
            return response()->json(['message' => 'Shop non-existent for this seller.'], 404);
        }

        $sellerId = $user->id;

        $totalProducts = Product::where('shop_id', $shop->id)->count();
        $lowStockCount = Product::where('shop_id', $shop->id)->where('stock_quantity', '<=', 5)->count();

        $ordersQuery = Order::whereHas('items', fn ($q) => $q->where('seller_id', $sellerId));

        $totalOrders = (clone $ordersQuery)->count();
        $pendingOrders = (clone $ordersQuery)->where('status', 'pending')->count();
        $completedOrders = (clone $ordersQuery)->where('status', 'delivered')->count();

        $totalRevenue = OrderItem::where('seller_id', $sellerId)
            ->whereHas('order', fn ($q) => $q->where('status', '!=', 'cancelled'))
            ->sum('subtotal');

        $recentOrders = (clone $ordersQuery)
            ->with(['buyer:id,full_name', 'items' => fn ($q) => $q->where('seller_id', $sellerId)->with('product:id,name')])
            ->latest()
            ->limit(5)
            ->get();

        $salesTrend = $this->monthlySales($sellerId);

        return response()->json([
            'summary' => [
                'total_revenue' => (float) $totalRevenue,
                'total_orders' => $totalOrders,
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
                'total_products' => $totalProducts,
                'low_stock_count' => $lowStockCount,
            ],
            'sales_trend' => $salesTrend,
            'recent_orders' => $recentOrders,
        ]);
    }

    private function monthlySales(int $sellerId): array
    {
        $start = now()->startOfMonth()->subMonths(5);

        $rows = OrderItem::query()
            ->where('seller_id', $sellerId)
            ->whereHas('order', fn ($q) => $q->where('status', '!=', 'cancelled')->where('created_at', '>=', $start))
            ->with('order:id,created_at')
            ->get();

        $months = [];

        foreach (range(0, 5) as $offset) {
            $month = $start->copy()->addMonths($offset);
            $months[] = [
                'month' => $month->format('M'),
                'key' => $month->format('Y-m'),
                'sales' => 0.0,
            ];
        }

        foreach ($rows as $row) {
            $key = optional($row->order?->created_at)->format('Y-m');

            foreach ($months as &$month) {
                if ($month['key'] === $key) {
                    $month['sales'] += (float) $row->subtotal;
                    break;
                }
            }
            unset($month);
        }

        return array_map(fn ($month) => [
            'month' => $month['month'],
            'sales' => round($month['sales'], 2),
        ], $months);
    }
}
