<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Register a new Seller (User + Shop)
     */
    public function registerSeller(Request $request)
    {
        $validated = $request->validate([
            'fullName'        => 'required|string|max:255',
            'email'           => 'required|string|email|max:255|unique:users,email',
            'password'        => 'required|string|min:8|confirmed',
            'gender'          => 'required|in:Male,Female',
            'phone'           => 'required|string|max:20',
            'location'        => 'required|string|max:255',
            'shopName'        => 'required|string|max:255',
            'shopNumber'      => 'required|string|max:100',
            'shopDescription' => 'nullable|string|max:500',
            'license'         => 'nullable|file|mimes:pdf,jpg,png,jpeg|max:5120',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            $licensePath = null;
            if ($request->hasFile('license')) {
                $licensePath = $request->file('license')->store('licenses', 'local');
            }

            // User Creation (Password automatically hashed via Model cast)
            $user = User::create([
                'full_name' => $validated['fullName'],
                'email'     => $validated['email'],
                'password'  => $validated['password'],
                'gender'    => $validated['gender'],
                'phone'     => $validated['phone'],
                'role'      => 'seller',
            ]);

            // Shop Creation using fallback values for all required columns
            $user->shop()->create([
                'shop_name'        => $validated['shopName'],
                'name'             => $validated['shopName'],
                'shop_number'      => $validated['shopNumber'],
                'phone'            => $validated['phone'],
                'location'         => $validated['location'],
                'shop_description' => $validated['shopDescription'] ?? 'Handwoven cultural cloth from Bahir Dar.',
                'description'      => $validated['shopDescription'] ?? 'Handwoven cultural cloth from Bahir Dar.',
                'license'          => $licensePath ?? 'N/A',
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'message' => 'Seller registered successfully',
                'user'    => [
                    'id'        => $user->id,
                    'full_name' => $user->full_name,
                    'email'     => $user->email,
                    'role'      => $user->role,
                    'shop'      => [
                        'shop_name' => $validated['shopName'],
                        'location'  => $validated['location'],
                    ],
                ],
                'token'   => $token,
            ], 201);
        });
    }

    /**
     * Register a new Buyer
     */
    public function registerBuyer(Request $request)
    {
        $validated = $request->validate([
            'fullName' => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'gender'   => 'required|in:Male,Female',
        ]);

        $user = User::create([
            'full_name' => $validated['fullName'],
            'email'    => $validated['email'],
            'password' => $validated['password'],
            'gender'   => $validated['gender'],
            'role'     => 'buyer',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Buyer registered successfully',
            'user'    => [
                'id'        => $user->id,
                'full_name' => $user->full_name,
                'email'     => $user->email,
                'role'      => $user->role,
            ],
            'token'   => $token,
        ], 201);
    }

    /**
     * Login User
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::with('shop')->where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials do not match our records.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Logged in successfully',
            'user'    => [
                'id'        => $user->id,
                'full_name' => $user->full_name,
                'email'     => $user->email,
                'role'      => $user->role,
                'shop'      => $user->shop ? [
                    'id'        => $user->shop->id,
                    'shop_name' => $user->shop->shop_name ?? $user->shop->name,
                ] : null,
            ],
            'token'   => $token,
        ], 200);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('shop'));
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }
}
