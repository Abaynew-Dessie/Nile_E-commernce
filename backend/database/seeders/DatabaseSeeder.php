<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Notification;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Review;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $categories = collect([
            ['name' => 'Kemis & Dresses', 'slug' => 'kemis-dresses'],
            ['name' => 'Netela & Shawls', 'slug' => 'netela-shawls'],
            ['name' => 'Gabi & Blankets', 'slug' => 'gabi-blankets'],
            ['name' => 'Men\'s Traditional', 'slug' => 'mens-traditional'],
            ['name' => 'Children\'s Wear', 'slug' => 'childrens-wear'],
            ['name' => 'Fabrics & Accessories', 'slug' => 'fabrics-accessories'],
        ])->mapWithKeys(fn ($category) => [
            $category['slug'] => Category::updateOrCreate(['slug' => $category['slug']], $category),
        ]);

        $sellers = [
            [
                'user' => [
                    'full_name' => 'Hanna Tesfaye',
                    'email' => 'hanna@tanweavers.test',
                    'password' => 'password123',
                    'gender' => 'Female',
                    'phone' => '0918 245 671',
                    'role' => 'seller',
                ],
                'shop' => [
                    'shop_name' => 'Tana Weavers',
                    'name' => 'Tana Weavers',
                    'shop_number' => 'BW-014',
                    'phone' => '0918 245 671',
                    'location' => 'Belay Zeleke Road, Bahir Dar',
                    'shop_description' => 'A family weaving workshop beside Lake Tana, working with cotton grown in the Amhara highlands.',
                    'description' => 'A family weaving workshop beside Lake Tana, working with cotton grown in the Amhara highlands.',
                    'license' => 'N/A',
                    'social_links' => ['facebook' => '', 'instagram' => '', 'telegram' => ''],
                ],
            ],
            [
                'user' => [
                    'full_name' => 'Dawit Alemu',
                    'email' => 'dawit@abaytextiles.test',
                    'password' => 'password123',
                    'gender' => 'Male',
                    'phone' => '0921 337 208',
                    'role' => 'seller',
                ],
                'shop' => [
                    'shop_name' => 'Abay Heritage Textiles',
                    'name' => 'Abay Heritage Textiles',
                    'shop_number' => 'BW-027',
                    'phone' => '0921 337 208',
                    'location' => 'Kebele 05, Bahir Dar',
                    'shop_description' => 'Handwoven netela, kuta and kemis made by weavers in Bahir Dar and the surrounding countryside.',
                    'description' => 'Handwoven netela, kuta and kemis made by weavers in Bahir Dar and the surrounding countryside.',
                    'license' => 'N/A',
                    'social_links' => ['facebook' => '', 'instagram' => '', 'telegram' => ''],
                ],
            ],
            [
                'user' => [
                    'full_name' => 'Zewditu Bekele',
                    'email' => 'zewditu@handwoven.test',
                    'password' => 'password123',
                    'gender' => 'Female',
                    'phone' => '0930 118 442',
                    'role' => 'seller',
                ],
                'shop' => [
                    'shop_name' => 'Zewditu Handwoven House',
                    'name' => 'Zewditu Handwoven House',
                    'shop_number' => 'BW-041',
                    'phone' => '0930 118 442',
                    'location' => 'Tana Sub-city, Bahir Dar',
                    'shop_description' => 'Ceremonial pieces and heirloom gabi woven in the old Amhara tradition.',
                    'description' => 'Ceremonial pieces and heirloom gabi woven in the old Amhara tradition.',
                    'license' => 'N/A',
                    'social_links' => ['facebook' => '', 'instagram' => '', 'telegram' => ''],
                ],
            ],
        ];

        $shops = collect($sellers)->map(function (array $seller) {
            $user = User::updateOrCreate(
                ['email' => $seller['user']['email']],
                $seller['user']
            );

            return Shop::updateOrCreate(
                ['user_id' => $user->id],
                $seller['shop']
            );
        })->keyBy(fn (Shop $shop) => $shop->shop_name);

        $buyer = User::updateOrCreate(
            ['email' => 'buyer@bahirdar.test'],
            [
                'full_name' => 'Selam Girma',
                'password' => 'password123',
                'gender' => 'Female',
                'phone' => '0942 556 810',
                'role' => 'buyer',
            ]
        );

        $reviewer = User::updateOrCreate(
            ['email' => 'mekdes@bahirdar.test'],
            [
                'full_name' => 'Mekdes Ayalew',
                'password' => 'password123',
                'gender' => 'Female',
                'phone' => '0913 440 228',
                'role' => 'buyer',
            ]
        );

        $products = [
            [
                'shop' => 'Tana Weavers',
                'category' => 'kemis-dresses',
                'name' => 'Bahir Dar Heritage Kemis',
                'slug' => 'bahir-dar-heritage-kemis',
                'price' => 4800,
                'discount_price' => 4200,
                'stock_quantity' => 12,
                'image' => 'kemis-white.jpg',
                'description' => 'A handwoven cotton kemis finished with a fine tilet border in lake-blue and gold. Cut and sewn in Bahir Dar by Tana Weavers, it is light enough for daytime wear and elegant enough for weddings and Timket.',
            ],
            [
                'shop' => 'Tana Weavers',
                'category' => 'kemis-dresses',
                'name' => 'Tana Sunset Kemis',
                'slug' => 'tana-sunset-kemis',
                'price' => 5600,
                'discount_price' => null,
                'stock_quantity' => 8,
                'image' => 'kemis-heritage.jpg',
                'description' => 'The Tana Sunset Kemis carries a wide hand-embroidered tilet in green, gold and red. Each panel is woven on a traditional loom and joined by hand, so no two dresses are exactly alike.',
            ],
            [
                'shop' => 'Abay Heritage Textiles',
                'category' => 'kemis-dresses',
                'name' => 'Lake Tana Classic Kemis',
                'slug' => 'lake-tana-classic-kemis',
                'price' => 4500,
                'discount_price' => 3900,
                'stock_quantity' => 15,
                'image' => 'kemis-classic.jpg',
                'description' => 'A soft white cotton kemis with a colourful geometric tilet, the everyday formal dress of Bahir Dar. Breathable, machine-finished seams and handwoven cloth.',
            ],
            [
                'shop' => 'Zewditu Handwoven House',
                'category' => 'kemis-dresses',
                'name' => 'Gondar Black-Tilet Kemis',
                'slug' => 'gondar-black-tilet-kemis',
                'price' => 6200,
                'discount_price' => null,
                'stock_quantity' => 6,
                'image' => 'kemis-black-tilet.jpg',
                'description' => 'Inspired by the black-and-white tilet favoured around Gondar and the old Amhara courts. Heavier ceremonial cotton with dense hand embroidery along the neckline and cuffs.',
            ],
            [
                'shop' => 'Tana Weavers',
                'category' => 'netela-shawls',
                'name' => 'Lightweight Netela',
                'slug' => 'lightweight-netela',
                'price' => 1250,
                'discount_price' => 990,
                'stock_quantity' => 40,
                'image' => 'netela-wrap.jpg',
                'description' => 'A fine two-panel netela woven from highland cotton, with a narrow tilet edge. Wear it over the shoulders for church, coffee ceremonies or cool evenings by the lake.',
            ],
            [
                'shop' => 'Abay Heritage Textiles',
                'category' => 'netela-shawls',
                'name' => 'Everyday Netela',
                'slug' => 'everyday-netela',
                'price' => 850,
                'discount_price' => null,
                'stock_quantity' => 60,
                'image' => 'simply-netela.jpg',
                'description' => 'A simple, durable netela in natural cotton. Softened after weaving and finished with a hand-knotted fringe, it is the shawl we sell most often to families in Bahir Dar.',
            ],
            [
                'shop' => 'Zewditu Handwoven House',
                'category' => 'gabi-blankets',
                'name' => 'Handwoven Gabi Blanket',
                'slug' => 'handwoven-gabi-blanket',
                'price' => 3400,
                'discount_price' => 2950,
                'stock_quantity' => 10,
                'image' => 'gabi.jpg',
                'description' => 'A thick four-layer gabi woven from locally spun cotton. Traditionally given at weddings and used through the cool highland nights, this one is finished with a soft hand-knotted edge.',
            ],
            [
                'shop' => 'Abay Heritage Textiles',
                'category' => 'netela-shawls',
                'name' => 'Kuta Shawl',
                'slug' => 'kuta-shawl',
                'price' => 1800,
                'discount_price' => null,
                'stock_quantity' => 18,
                'image' => 'kuta.jpg',
                'description' => 'A handwoven kuta with a bold woven border, worn over the shoulders by women and men across the Amhara region. Loom-finished cotton with a slightly crisp drape.',
            ],
            [
                'shop' => 'Tana Weavers',
                'category' => 'mens-traditional',
                'name' => 'Men\'s Traditional Robe',
                'slug' => 'mens-traditional-robe',
                'price' => 3900,
                'discount_price' => 3450,
                'stock_quantity' => 9,
                'image' => 'mens-turban.jpg',
                'description' => 'A white cotton robe with a narrow woven border, cut for a relaxed fit. Suitable for church, holidays and formal family occasions in Bahir Dar.',
            ],
            [
                'shop' => 'Zewditu Handwoven House',
                'category' => 'mens-traditional',
                'name' => 'Elder\'s Ceremonial Robe',
                'slug' => 'elders-ceremonial-robe',
                'price' => 4600,
                'discount_price' => null,
                'stock_quantity' => 5,
                'image' => 'elder-robe.jpg',
                'description' => 'A full-length ceremonial robe in heavier handwoven cotton, with a hand-finished collar and layered front. Made to order in the traditional style for elders and church occasions.',
            ],
            [
                'shop' => 'Abay Heritage Textiles',
                'category' => 'childrens-wear',
                'name' => 'Children\'s Cultural Set',
                'slug' => 'childrens-cultural-set',
                'price' => 1600,
                'discount_price' => 1350,
                'stock_quantity' => 25,
                'image' => 'kids.jpg',
                'description' => 'A cheerful cultural outfit for children, with a woven tilet waistband and a soft cotton top. Available in small and medium sizes for family celebrations and school events.',
            ],
            [
                'shop' => 'Tana Weavers',
                'category' => 'fabrics-accessories',
                'name' => 'Handwoven Cotton Fabric (2 m)',
                'slug' => 'handwoven-cotton-fabric',
                'price' => 900,
                'discount_price' => null,
                'stock_quantity' => 70,
                'image' => 'weaving.jpg',
                'description' => 'Two metres of handwoven highland cotton, straight from the loom. Buy it to make your own kemis, netela or table linen, or as a sample of Bahir Dar weaving.',
            ],
            [
                'shop' => 'Zewditu Handwoven House',
                'category' => 'fabrics-accessories',
                'name' => 'Embroidered Ceremonial Vest',
                'slug' => 'embroidered-ceremonial-vest',
                'price' => 5200,
                'discount_price' => null,
                'stock_quantity' => 4,
                'image' => 'textile-detail.jpg',
                'description' => 'A richly embroidered ceremonial vest worked in the old style, with metal thread and hand-set trim. A collector\'s piece from Zewditu\'s workshop; limited to four.',
            ],
        ];

        foreach ($products as $item) {
            $shop = $shops[$item['shop']];
            $category = $categories[$item['category']];

            $product = Product::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'shop_id' => $shop->id,
                    'category_id' => $category->id,
                    'name' => $item['name'],
                    'price' => $item['price'],
                    'discount_price' => $item['discount_price'],
                    'stock_quantity' => $item['stock_quantity'],
                    'description' => $item['description'],
                    'status' => 'active',
                ]
            );

            ProductImage::updateOrCreate(
                ['product_id' => $product->id, 'is_primary' => true],
                ['image_path' => 'products/' . $item['image']]
            );

            $product->reviews()->delete();

            foreach ([$buyer, $reviewer] as $index => $reviewerUser) {
                if ($index === 1 && $item['slug'] === 'embroidered-ceremonial-vest') {
                    continue;
                }

                Review::create([
                    'shop_id' => $shop->id,
                    'user_id' => $reviewerUser->id,
                    'product_id' => $product->id,
                    'rating' => $index === 0 ? 5 : 4,
                    'comment' => $index === 0
                        ? 'Beautiful handwork and the tilet is even richer in person. Delivered carefully in Bahir Dar.'
                        : 'Good quality cotton and a fair price. The colour is very close to the photos.',
                    'reply' => null,
                ]);
            }
        }

        Notification::updateOrCreate(
            ['user_id' => $shops['Tana Weavers']->user_id, 'title' => 'Welcome to your store'],
            [
                'type' => 'system',
                'message' => 'Your Tana Weavers store is live. Keep stock counts up to date before the weekend market.',
                'read' => false,
            ]
        );

        $this->command?->info('Seeded Bahir Dar cultural cloth catalogue.');
        $this->command?->info('Buyer: buyer@bahirdar.test / password123');
        $this->command?->info('Seller: hanna@tanweavers.test / password123');
    }
}
