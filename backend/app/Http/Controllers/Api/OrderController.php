<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * Get orders containing products belonging to the logged-in seller.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Order::whereHas('items.product.shop', function ($q) use ($user) {
            $q->where('user_id', $user->id);
        })->with(['user:id,full_name,email', 'items.product']);

        // Filter by Status
        if ($request->has('status') && !empty($request->status) && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Search by Order ID or Customer Name
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('id', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('full_name', 'like', "%{$search}%");
                  });
            });
        }

        $orders = $query->latest()->paginate(10);

        return response()->json($orders);
    }

    /**
     * Get specific order details.
     */
    public function show(Request $request, $id)
    {
        $user = $request->user();

        $order = Order::whereHas('items.product.shop', function ($q) use ($user) {
            $q->where('user_id', $user->id);
        })->with(['user', 'items.product.images'])->findOrFail($id);

        return response()->json($order);
    }

    /**
     * Update order status (Pending, Processing, Shipped, Delivered, Cancelled).
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled',
        ]);

        $user = $request->user();

        $order = Order::whereHas('items.product.shop', function ($q) use ($user) {
            $q->where('user_id', $user->id);
        })->findOrFail($id);

        $order->status = $request->status;
        $order->save();

        return response()->json([
            'message' => 'Order status updated successfully.',
            'order'   => $order,
        ]);
    }
}
