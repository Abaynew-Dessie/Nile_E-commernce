<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class SettingsController extends Controller
{
    // GET /api/seller/settings/payout
    public function getPayout(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'payout_method'  => $user->payout_method ?? 'telebirr',
            'account_name'   => $user->payout_account_name ?? '',
            'account_number' => $user->payout_account_number ?? '',
        ]);
    }

    // PUT /api/seller/settings/payout
    public function updatePayout(Request $request)
    {
        $request->validate([
            'payout_method'  => 'required|string',
            'account_name'   => 'required|string|max:255',
            'account_number' => 'required|string|max:255',
        ]);

        $user = $request->user();
        $user->payout_method = $request->payout_method;
        $user->payout_account_name = $request->account_name;
        $user->payout_account_number = $request->account_number;
        $user->save();

        return response()->json(['message' => 'Payout preferences saved successfully!']);
    }

    // PUT /api/seller/settings/password
    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'new_password'     => ['required', 'confirmed', Password::min(8)],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Current password does not match.'], 422);
        }

        $user->password = Hash::make($request->new_password);
        $user->save();

        return response()->json(['message' => 'Password updated successfully!']);
    }
}
