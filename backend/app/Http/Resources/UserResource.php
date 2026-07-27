<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'gender' => $this->gender,
            'license_number' => $this->license_number,
            'phone' => $this->phone,
            'location' => [
                'region' => $this->region,
                'city' => $this->city,
                'sub_city' => $this->sub_city,
                'wereda' => $this->wereda,
                'kebele' => $this->kebele,
            ],
            'shop' => [
                'number' => $this->shop_number,
                'description' => $this->shop_description,
            ],
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
