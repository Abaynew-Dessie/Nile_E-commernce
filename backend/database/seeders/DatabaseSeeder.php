<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $categories = [
            ["name" => "Men's Collection", "slug" => "mens-collection"],
            ["name" => "Female's Collection", "slug" => "females-collection"],
            ["name" => "Kid's Collection", "slug" => "kids-collection"],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['slug' => $cat['slug']], $cat);
        }
    }
}


