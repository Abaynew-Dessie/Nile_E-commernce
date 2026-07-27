<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\Response;

class RegisterController extends Controller
{
    public function register(RegisterRequest $request)
{
    $validated = $request->validated();

    if ($request->hasFile('license')) {
        $validated['license'] = $request
            ->file('license')
            ->store('licenses', 'public');
    }

    $user = User::create($validated);

    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([
        'success' => true,
        'message' => 'Vendor registered successfully.',
        'user' => new UserResource($user),
        'access_token' => $token,
        'token_type' => 'Bearer',
    ], 201);
}
}
