<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\Shop;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    /**
     * Public, paginated product catalogue with search and filters.
     */
    public function products(Request $request)
    {
        $query = Product::query()
            ->where('status', 'active')
            ->with(['category:id,name', 'shop:id,shop_name,name,location', 'images'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews');

        if ($search = trim((string) $request->query('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->query('category_id'));
        }

        if ($request->filled('shop_id')) {
            $query->where('shop_id', $request->query('shop_id'));
        }

        match ($request->query('sort')) {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'rating' => $query->orderByDesc('reviews_avg_rating'),
            default => $query->latest(),
        };

        $products = $query->paginate(12)->withQueryString();

        $products->setCollection(
            $products->getCollection()->map(fn (Product $product) => $this->transformProduct($product))
        );

        return response()->json($products);
    }

    /**
     * Public single-product page with reviews.
     */
    public function product(string $slug)
    {
        $product = Product::query()
            ->where('status', 'active')
            ->where('slug', $slug)
            ->with([
                'category:id,name',
                'shop:id,shop_name,name,location,description,shop_description,logo_path',
                'images',
                'reviews.user:id,full_name',
            ])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->firstOrFail();

        $related = Product::query()
            ->where('status', 'active')
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)
            ->with(['images', 'shop:id,shop_name,name,location'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->limit(4)
            ->get()
            ->map(fn (Product $item) => $this->transformProduct($item));

        return response()->json([
            'product' => $this->transformProduct($product, true),
            'related' => $related,
        ]);
    }

    /**
     * Public list of shops in the Bahir Dar marketplace.
     */
    public function shops()
    {
        $shops = Shop::query()
            ->withCount(['products' => fn ($q) => $q->where('status', 'active')])
            ->orderByDesc('products_count')
            ->get()
            ->map(fn (Shop $shop) => $this->transformShop($shop));

        return response()->json(['data' => $shops]);
    }

    /**
     * Public shop storefront with its active products.
     */
    public function shop(int $id)
    {
        $shop = Shop::query()
            ->withCount(['products' => fn ($q) => $q->where('status', 'active')])
            ->findOrFail($id);

        $products = Product::query()
            ->where('shop_id', $shop->id)
            ->where('status', 'active')
            ->with(['category:id,name', 'images'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->latest()
            ->get()
            ->map(fn (Product $product) => $this->transformProduct($product));

        return response()->json([
            'shop' => $this->transformShop($shop),
            'products' => $products,
        ]);
    }

    /**
     * Public category list with active product counts.
     */
    public function categories()
    {
        $categories = Category::query()
            ->withCount(['products' => fn ($q) => $q->where('status', 'active')])
            ->orderBy('name')
            ->get();

        return response()->json($categories);
    }

    private function transformProduct(Product $product, bool $detailed = false): array
    {
        $images = $product->images->map(fn ($image) => [
            'id' => $image->id,
            'path' => $image->image_path,
            'url' => asset('uploads/' . $image->image_path),
            'is_primary' => (bool) $image->is_primary,
        ])->values();

        $payload = [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'price' => (float) $product->price,
            'discount_price' => $product->discount_price !== null ? (float) $product->discount_price : null,
            'effective_price' => (float) ($product->discount_price ?? $product->price),
            'stock_quantity' => (int) $product->stock_quantity,
            'in_stock' => $product->stock_quantity > 0,
            'status' => $product->status,
            'rating' => round((float) ($product->reviews_avg_rating ?? 0), 1),
            'reviews_count' => (int) ($product->reviews_count ?? 0),
            'image_url' => $images->first()['url'] ?? null,
            'images' => $images,
            'category' => $product->category ? [
                'id' => $product->category->id,
                'name' => $product->category->name,
            ] : null,
            'shop' => $product->shop ? [
                'id' => $product->shop->id,
                'name' => $product->shop->shop_name ?? $product->shop->name,
                'location' => $product->shop->location,
                'logo_url' => $product->shop->logo_path ? asset('uploads/' . $product->shop->logo_path) : null,
            ] : null,
        ];

        if ($detailed) {
            $payload['description'] = $product->description;
            $payload['shop']['description'] = $product->shop?->description ?? $product->shop?->shop_description;
            $payload['reviews'] = $product->reviews
                ->sortByDesc('created_at')
                ->map(fn ($review) => [
                    'id' => $review->id,
                    'rating' => (int) $review->rating,
                    'comment' => $review->comment,
                    'reply' => $review->reply,
                    'user_name' => $review->user?->full_name ?? 'Customer',
                    'created_at' => optional($review->created_at)->toIso8601String(),
                ])->values();
        }

        return $payload;
    }

    private function transformShop(Shop $shop): array
    {
        return [
            'id' => $shop->id,
            'name' => $shop->shop_name ?? $shop->name,
            'location' => $shop->location,
            'phone' => $shop->phone ?? $shop->shop_number,
            'description' => $shop->description ?? $shop->shop_description,
            'logo_url' => $shop->logo_path ? asset('uploads/' . $shop->logo_path) : null,
            'banner_url' => $shop->banner_path ? asset('uploads/' . $shop->banner_path) : null,
            'products_count' => (int) ($shop->products_count ?? 0),
        ];
    }
}
