<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name' => 'required|string|max:255',

            'email' => 'required|email|unique:users,email',

            'password' => 'required|string|min:8|confirmed',

            'gender' => 'required|in:Male,Female',

            'license' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',

            'phone' => 'required|string|max:20',

            'location' => 'required|string|max:255',

            'shop_name' => 'required|string|max:255',

            'shop_number' => 'required|string|max:100',

            'shop_description' => 'nullable|string|max:500',
        ];
    }
}
