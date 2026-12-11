<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function summary(Request $request)
    {
        $sellerId = $request->user()->id;

        $nonCancelled = fn ($query) => $query->whereHas('order', fn ($order) => $order->where('status', '!=', 'cancelled'));

        $totalRevenue = $nonCancelled(OrderItem::where('seller_id', $sellerId))->sum('subtotal');
        $totalItemsSold = $nonCancelled(OrderItem::where('seller_id', $sellerId))->sum('quantity');

        $totalOrders = Order::whereHas('items', fn ($q) => $q->where('seller_id', $sellerId))->count();
        $completedOrders = Order::whereHas('items', fn ($q) => $q->where('seller_id', $sellerId))
            ->where('status', 'delivered')
            ->count();

        $topProducts = OrderItem::query()
            ->where('seller_id', $sellerId)
            ->whereHas('order', fn ($order) => $order->where('status', '!=', 'cancelled'))
            ->select('product_id', DB::raw('SUM(quantity) as total_sold'), DB::raw('SUM(subtotal) as total_earnings'))
            ->with('product:id,name,price')
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        return response()->json([
            'summary' => [
                'total_revenue' => (float) $totalRevenue,
                'total_items' => (int) $totalItemsSold,
                'total_orders' => $totalOrders,
                'conversion' => $totalOrders > 0
                    ? round(($completedOrders / $totalOrders) * 100, 1) . '%'
                    : '0%',
            ],
            'top_products' => $topProducts,
        ]);
    }
}
