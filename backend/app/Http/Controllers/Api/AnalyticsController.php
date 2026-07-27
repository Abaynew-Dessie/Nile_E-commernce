<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function summary(Request $request)
    {
        $sellerId = $request->user()->id;

        // Total Revenue from completed orders
        $totalRevenue = OrderItem::where('seller_id', $sellerId)
            ->whereHas('order', function ($q) {
                $q->where('status', '!=', 'cancelled');
            })
            ->sum('subtotal');

        // Total Units Sold
        $totalItemsSold = OrderItem::where('seller_id', $sellerId)
            ->whereHas('order', function ($q) {
                $q->where('status', '!=', 'cancelled');
            })
            ->sum('quantity');

        // Total Orders Count
        $totalOrders = Order::whereHas('items', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })->count();

        // Top Selling Products
        $topProducts = OrderItem::where('seller_id', $sellerId)
            ->select('product_id', DB::raw('SUM(quantity) as total_sold'), DB::raw('SUM(subtotal) as total_earnings'))
            ->with('product:id,title,price,featured_image')
            ->groupBy('product_id')
            ->orderBy('total_sold', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'summary' => [
                'total_revenue'  => (float) $totalRevenue,
                'total_items'    => (int) $totalItemsSold,
                'total_orders'   => (int) $totalOrders,
                'conversion'     => '3.2%', // Mocked conversion rate
            ],
            'top_products' => $topProducts
        ]);
    }
}
