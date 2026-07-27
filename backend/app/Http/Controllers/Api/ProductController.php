<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    /**
     * List products for seller with search, filter, and pagination
     */
    public function index(Request $request)
    {
        $shop = $request->user()->shop;

        if (!$shop) {
            return response()->json(['message' => 'Shop not found'], 404);
        }

        $query = Product::with(['category', 'images'])
            ->where('shop_id', $shop->id);

        // Search Filter
        if ($request->has('search') && $request->search != '') {
            $search = $request->search;
            $query->where('name', 'LIKE', "%{$search}%");
        }

        // Category Filter
        if ($request->has('category_id') && $request->category_id != '') {
            $query->where('category_id', $request->category_id);
        }

        $products = $query->latest()->paginate(10);

        return response()->json($products);
    }

    /**
     * Store new product with image uploads
     */
    public function store(Request $request)
    {
        $shop = $request->user()->shop;

        if (!$shop) {
            return response()->json(['message' => 'Shop non-existent for this account.'], 403);
        }

        $validated = $request->validate([
            'name'           => 'required|string|max:255',
            'category_id'    => 'required|exists:categories,id',
            'price'          => 'required|numeric|min:0',
            'discount_price' => 'nullable|numeric|lt:price',
            'stock_quantity' => 'required|integer|min:0',
            'description'    => 'required|string|min:10',
            'status'         => 'required|in:active,draft,out_of_stock',
            'images.*'       => 'image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        $product = Product::create([
            'shop_id'        => $shop->id,
            'category_id'    => $validated['category_id'],
            'name'           => $validated['name'],
            'slug'           => Str::slug($validated['name']) . '-' . Str::random(5),
            'price'          => $validated['price'],
            'discount_price' => $validated['discount_price'] ?? null,
            'stock_quantity' => $validated['stock_quantity'],
            'description'    => $validated['description'],
            'status'         => $validated['status'],
        ]);

        // Upload Product Images
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $file) {
                $path = $file->store('products', 'public');
                $product->images()->create([
                    'image_path' => $path,
                    'is_primary' => $index === 0,
                ]);
            }
        }

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product->load(['category', 'images']),
        ], 201);
    }

    /**
     * Delete Product
     */
    public function destroy(Request $request, $id)
    {
        $shop = $request->user()->shop;
        $product = Product::where('shop_id', $shop->id)->findOrFail($id);

        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->image_path);
        }

        $product->delete();

        return response()->json(['message' => 'Product deleted successfully']);
    }

    /**
     * Get All Available Categories
     *//**
     * Get All Available Categories (Auto-creates default categories if empty)
     */
    public function categories()
    {
        $categories = Category::all();

        // If no categories exist in database, automatically seed them on the fly!
        if ($categories->isEmpty()) {
            $defaultCategories = [
                ['name' => "Men's Collection", 'slug' => 'mens-collection'],
                ['name' => "Female's Collection", 'slug' => 'females-collection'],
                ['name' => "Kid's Collection", 'slug' => 'kids-collection'],
            ];

            foreach ($defaultCategories as $cat) {
                Category::create($cat);
            }

            $categories = Category::all();
        }

        return response()->json($categories);
    }
}
