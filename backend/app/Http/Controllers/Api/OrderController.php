<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * Orders containing items sold by the authenticated seller.
     */
    public function index(Request $request)
    {
        $sellerId = $request->user()->id;

        $query = Order::query()
            ->whereHas('items', fn ($q) => $q->where('seller_id', $sellerId))
            ->with([
                'buyer:id,full_name,email',
                'items' => fn ($q) => $q->where('seller_id', $sellerId)->with('product:id,name'),
            ])
            ->latest();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('id', 'like', "%{$search}%")
                    ->orWhereHas('buyer', fn ($buyer) => $buyer->where('full_name', 'like', "%{$search}%"));
            });
        }

        return response()->json($query->paginate(10)->withQueryString());
    }

    /**
     * Single order for the authenticated seller.
     */
    public function show(Request $request, int $id)
    {
        $sellerId = $request->user()->id;

        $order = Order::query()
            ->whereHas('items', fn ($q) => $q->where('seller_id', $sellerId))
            ->with([
                'buyer:id,full_name,email',
                'items' => fn ($q) => $q->where('seller_id', $sellerId)->with('product.images'),
            ])
            ->findOrFail($id);

        return response()->json($order);
    }

    /**
     * Update order status for an order containing the seller's items.
     */
    public function updateStatus(Request $request, int $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled',
        ]);

        $sellerId = $request->user()->id;

        $order = Order::query()
            ->whereHas('items', fn ($q) => $q->where('seller_id', $sellerId))
            ->findOrFail($id);

        $order->update([
            'status' => $validated['status'],
            'payment_status' => $validated['status'] === 'delivered' && $order->payment_method === 'cash'
                ? 'paid'
                : $order->payment_status,
        ]);

        return response()->json([
            'message' => 'Order status updated successfully.',
            'order' => $order,
        ]);
    }
}
