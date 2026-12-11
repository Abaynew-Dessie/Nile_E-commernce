<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Shop;
use Illuminate\Support\Facades\Storage;

class ShopController extends Controller
{
    // GET /api/seller/shop
    public function show(Request $request)
    {
        $user = $request->user();

        $defaultName = ($user->full_name ?? 'Seller') . "'s Shop";
        $shop = Shop::firstOrCreate(
            ['user_id' => $user->id],
            [
                'shop_name' => $defaultName,
                'name'      => $defaultName,
                'license'   => 'N/A', // Provides a default value for license
            ]
        );

        return response()->json([
            'id'           => $shop->id,
            'name'         => $shop->shop_name ?? $shop->name,
            'phone'        => $shop->phone ?? $shop->shop_number,
            'location'     => $shop->location,
            'description'  => $shop->description ?? $shop->shop_description,
            'license'      => $shop->license,
            'logo_url'     => $shop->logo_path ? asset('uploads/' . $shop->logo_path) : null,
            'banner_url'   => $shop->banner_path ? asset('uploads/' . $shop->banner_path) : null,
            'social_links' => $shop->social_links,
        ]);
    }

    // POST /api/seller/shop
    public function update(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'phone'       => 'nullable|string|max:255',
            'location'    => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'license'     => 'nullable|string',
            'logo'        => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'banner'      => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
        ]);

        $user = $request->user();

        // Pass 'license' during creation to satisfy NOT NULL condition
        $shop = Shop::firstOrCreate(
            ['user_id' => $user->id],
            [
                'shop_name' => $request->name,
                'name'      => $request->name,
                'license'   => $request->license ?? 'N/A',
            ]
        );

        // Upload Logo
        if ($request->hasFile('logo')) {
            if ($shop->logo_path) {
                Storage::disk('public')->delete($shop->logo_path);
            }
            $shop->logo_path = $request->file('logo')->store('shops/logos', 'public');
        }

        // Upload Banner
        if ($request->hasFile('banner')) {
            if ($shop->banner_path) {
                Storage::disk('public')->delete($shop->banner_path);
            }
            $shop->banner_path = $request->file('banner')->store('shops/banners', 'public');
        }

        $shop->shop_name = $request->name;
        $shop->name = $request->name;
        $shop->phone = $request->phone;
        $shop->location = $request->location;
        $shop->description = $request->description;

        if ($request->filled('license')) {
            $shop->license = $request->license;
        }

        // Social Links JSON
        $shop->social_links = [
            'facebook'  => $request->facebook ?? '',
            'instagram' => $request->instagram ?? '',
            'telegram'  => $request->telegram ?? '',
        ];

        $shop->save();

        $logoUrl = $shop->logo_path ? asset('uploads/' . $shop->logo_path) : null;
        $bannerUrl = $shop->banner_path ? asset('uploads/' . $shop->banner_path) : null;

        return response()->json([
            'message'    => 'Shop profile updated successfully!',
            'shop'       => $shop,
            'logo_url'   => $logoUrl,
            'banner_url' => $bannerUrl,
        ]);
    }
}
