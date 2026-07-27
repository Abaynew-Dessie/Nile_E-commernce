<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;

class ReviewController extends Controller
{
    // GET /api/v1/seller/reviews
    public function index(Request $request)
    {
        $shop =$request->user()->shop;

        if (!$shop) {
            return response()->json(['data' => [], 'summary' => ['average' => 0, 'total' => 0]]);
        }

        $reviews = Review::with(['user:id,full_name', 'product:id,name'])
            ->where('shop_id', $shop->id)
            ->latest()
            ->get();

        $avgRating =$reviews->avg('rating') ?? 0;

        return response()->json([
            'summary' => [
                'average' => round($avgRating, 1),
                'total'   => $reviews->count(),                 '5_star'  =>$reviews->where('rating', 5)->count(),
                '4_star'  => $reviews->where('rating', 4)->count(),                 '3_star'  =>$reviews->where('rating', 3)->count(),
                '2_star'  => $reviews->where('rating', 2)->count(),                 '1_star'  =>$reviews->where('rating', 1)->count(),
            ],
            'reviews' => $reviews,
        ]);
    }

    // POST /api/v1/seller/reviews/{id}/reply
    public function reply(Request $request,$id)
    {
        $request->validate([
            'reply' => 'required|string|max:1000',
        ]);

        $shop =$request->user()->shop;
        $review = Review::where('id', $id)->where('shop_id',$shop->id)->firstOrFail();

        $review->reply =$request->reply;
        $review->save();

        return response()->json([
            'message' => 'Reply posted successfully!',
            'review'  => $review,
        ]);
    }
}
