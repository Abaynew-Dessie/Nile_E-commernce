<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * Seller review inbox with rating summary.
     */
    public function index(Request $request)
    {
        $shop = $request->user()->shop;

        if (! $shop) {
            return response()->json([
                'summary' => [
                    'average' => 0,
                    'total' => 0,
                    '5_star' => 0,
                    '4_star' => 0,
                    '3_star' => 0,
                    '2_star' => 0,
                    '1_star' => 0,
                ],
                'reviews' => [],
            ]);
        }

        $reviews = Review::with(['user:id,full_name', 'product:id,name'])
            ->where('shop_id', $shop->id)
            ->latest()
            ->get();

        return response()->json([
            'summary' => [
                'average' => round((float) ($reviews->avg('rating') ?? 0), 1),
                'total' => $reviews->count(),
                '5_star' => $reviews->where('rating', 5)->count(),
                '4_star' => $reviews->where('rating', 4)->count(),
                '3_star' => $reviews->where('rating', 3)->count(),
                '2_star' => $reviews->where('rating', 2)->count(),
                '1_star' => $reviews->where('rating', 1)->count(),
            ],
            'reviews' => $reviews->map(fn (Review $review) => $this->transform($review))->values(),
        ]);
    }

    /**
     * Buyer submits or updates a product review.
     */
    public function store(Request $request, int $id)
    {
        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $product = Product::with('shop')->findOrFail($id);

        if ($product->shop?->user_id === $request->user()->id) {
            return response()->json(['message' => 'You cannot review your own product.'], 422);
        }

        $review = Review::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
            ],
            [
                'shop_id' => $product->shop_id,
                'rating' => $validated['rating'],
                'comment' => $validated['comment'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Thank you for your review.',
            'review' => $this->transform($review->load('user:id,full_name')),
        ], 201);
    }

    /**
     * Seller replies to a review belonging to their shop.
     */
    public function reply(Request $request, int $id)
    {
        $validated = $request->validate([
            'reply' => 'required|string|max:1000',
        ]);

        $shop = $request->user()->shop;

        if (! $shop) {
            return response()->json(['message' => 'Shop not found.'], 404);
        }

        $review = Review::where('id', $id)->where('shop_id', $shop->id)->firstOrFail();
        $review->reply = $validated['reply'];
        $review->save();

        return response()->json([
            'message' => 'Reply posted successfully.',
            'review' => $this->transform($review),
        ]);
    }

    private function transform(Review $review): array
    {
        return [
            'id' => $review->id,
            'rating' => (int) $review->rating,
            'comment' => $review->comment,
            'reply' => $review->reply,
            'created_at' => optional($review->created_at)->toIso8601String(),
            'user_name' => $review->user?->full_name ?? 'Customer',
            'product_name' => $review->product?->name,
        ];
    }
}
