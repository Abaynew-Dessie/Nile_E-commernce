<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryLog;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    /**
     * Place an order for the authenticated buyer.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1|max:100',
            'shipping_address' => 'required|string|max:500',
            'phone_number' => 'required|string|max:30',
            'payment_method' => 'required|in:telebirr,cbe_birr,cash',
        ]);

        $user = $request->user();

        return DB::transaction(function () use ($validated, $user) {
            $quantities = collect($validated['items'])
                ->groupBy('product_id')
                ->map(fn ($rows) => $rows->sum('quantity'));

            $products = Product::with('shop')
                ->whereIn('id', $quantities->keys())
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $orderItems = [];
            $total = 0.0;
            $sellerIds = [];
            $shopId = null;

            foreach ($quantities as $productId => $quantity) {
                $product = $products->get($productId);

                if (! $product || $product->status !== 'active') {
                    throw ValidationException::withMessages([
                        'items' => ["A product in your cart is no longer available."],
                    ]);
                }

                if ($product->stock_quantity < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => ["Only {$product->stock_quantity} unit(s) of {$product->name} remain in stock."],
                    ]);
                }

                $unitPrice = (float) ($product->discount_price ?? $product->price);
                $subtotal = round($unitPrice * $quantity, 2);

                $orderItems[] = [
                    'product_id' => $product->id,
                    'seller_id' => $product->shop?->user_id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'subtotal' => $subtotal,
                ];

                $total += $subtotal;
                $shopId ??= $product->shop_id;

                if ($product->shop?->user_id) {
                    $sellerIds[$product->shop->user_id] = true;
                }

                $previous = $product->stock_quantity;
                $newQuantity = $previous - $quantity;

                $product->update([
                    'stock_quantity' => $newQuantity,
                    'status' => $newQuantity === 0 ? 'out_of_stock' : $product->status,
                ]);

                InventoryLog::create([
                    'product_id' => $product->id,
                    'previous_quantity' => $previous,
                    'new_quantity' => $newQuantity,
                    'change_amount' => -$quantity,
                    'reason' => 'buyer_order',
                ]);
            }

            $order = Order::create([
                'buyer_id' => $user->id,
                'shop_id' => $shopId,
                'order_number' => 'BD-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
                'total_amount' => round($total, 2),
                'status' => 'pending',
                'payment_status' => $validated['payment_method'] === 'cash' ? 'unpaid' : 'pending',
                'payment_method' => $validated['payment_method'],
                'shipping_address' => $validated['shipping_address'],
                'phone_number' => $validated['phone_number'],
            ]);

            foreach ($orderItems as $item) {
                $order->items()->create($item);
            }

            foreach (array_keys($sellerIds) as $sellerId) {
                Notification::create([
                    'user_id' => $sellerId,
                    'type' => 'order',
                    'title' => 'New order received',
                    'message' => "Order {$order->order_number} was placed for " . number_format($total, 2) . ' ETB.',
                    'read' => false,
                ]);
            }

            return response()->json([
                'message' => 'Order placed successfully.',
                'order' => $order->load(['items.product.images', 'shop:id,shop_name,name']),
            ], 201);
        });
    }

    /**
     * Order history for the authenticated buyer.
     */
    public function index(Request $request)
    {
        $orders = Order::query()
            ->where('buyer_id', $request->user()->id)
            ->with(['items.product.images', 'shop:id,shop_name,name'])
            ->latest()
            ->paginate(10);

        return response()->json($orders);
    }
}
