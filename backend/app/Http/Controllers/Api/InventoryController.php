<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\InventoryLog;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    /**
     * Get stock overview and low-stock filter
     */
    public function index(Request $request)
    {
        $shop = $request->user()->shop;

        if (!$shop) {
            return response()->json(['message' => 'Shop non-existent.'], 404);
        }

        $query = Product::where('shop_id', $shop->id);

        if ($request->has('low_stock') && $request->low_stock == 'true') {
            $query->where('stock_quantity', '<=', 5);
        }

        if ($request->has('search') && $request->search != '') {
            $query->where('name', 'LIKE', "%{$request->search}%");
        }

        $products = $query->orderBy('stock_quantity', 'asc')->paginate(15);

        return response()->json($products);
    }

    /**
     * Update product stock quantity and create audit log
     */
    public function updateQuantity(Request $request, $id)
    {
        $validated = $request->validate([
            'stock_quantity' => 'required|integer|min:0',
            'reason'         => 'nullable|string|max:255',
        ]);

        $shop = $request->user()->shop;
        $product = Product::where('shop_id', $shop->id)->findOrFail($id);

        $previousQty = $product->stock_quantity;
        $newQty = $validated['stock_quantity'];
        $change = $newQty - $previousQty;

        $product->update([
            'stock_quantity' => $newQty,
            'status'         => $newQty == 0 ? 'out_of_stock' : ($product->status == 'out_of_stock' ? 'active' : $product->status),
        ]);

        // Record stock log
        InventoryLog::create([
            'product_id'        => $product->id,
            'previous_quantity' => $previousQty,
            'new_quantity'      => $newQty,
            'change_amount'     => $change,
            'reason'            => $validated['reason'] ?? 'manual_adjustment',
        ]);

        return response()->json([
            'message' => 'Stock quantity updated successfully',
            'product' => $product,
        ]);
    }
}
