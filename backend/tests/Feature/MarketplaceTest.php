<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MarketplaceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_public_catalogue_lists_real_products_with_images(): void
    {
        $response = $this->getJson('/api/v1/products');

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'effective_price', 'rating', 'image_url', 'shop', 'category'],
                ],
                'current_page',
                'last_page',
                'total',
            ]);

        $this->assertNotEmpty($response->json('data'));
        $this->assertNotNull($response->json('data.0.image_url'));
    }

    public function test_buyer_can_check_out_and_seller_sees_the_order(): void
    {
        $product = Product::where('stock_quantity', '>', 2)->firstOrFail();
        $buyer = User::where('email', 'buyer@bahirdar.test')->firstOrFail();
        $seller = User::where('email', 'hanna@tanweavers.test')->firstOrFail();

        Sanctum::actingAs($buyer);

        $response = $this->postJson('/api/v1/buyer/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
            'shipping_address' => 'Kebele 05, Bahir Dar',
            'phone_number' => '0911223344',
            'payment_method' => 'telebirr',
        ]);

        $response->assertCreated();
        $orderId = $response->json('order.id');

        $this->assertDatabaseHas('orders', [
            'id' => $orderId,
            'buyer_id' => $buyer->id,
            'status' => 'pending',
        ]);

        $this->assertSame(
            $product->stock_quantity - 2,
            $product->fresh()->stock_quantity
        );

        $this->getJson('/api/v1/buyer/orders')
            ->assertOk()
            ->assertJsonPath('total', 1);

        Sanctum::actingAs($seller);

        $this->getJson('/api/v1/seller/orders')
            ->assertOk()
            ->assertJsonPath('total', 1);

        $this->getJson('/api/v1/seller/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('summary.total_orders', 1);

        $this->patchJson("/api/v1/seller/orders/{$orderId}/status", ['status' => 'processing'])
            ->assertOk()
            ->assertJsonPath('order.status', 'processing');
    }

    public function test_buyer_cannot_access_seller_endpoints(): void
    {
        $buyer = User::where('email', 'buyer@bahirdar.test')->firstOrFail();
        Sanctum::actingAs($buyer);

        $this->getJson('/api/v1/seller/dashboard/stats')->assertForbidden();
        $this->getJson('/api/v1/seller/orders')->assertForbidden();
        $this->getJson('/api/v1/seller/products')->assertForbidden();
    }

    public function test_buyer_can_review_a_product_and_seller_can_reply(): void
    {
        $buyer = User::where('email', 'buyer@bahirdar.test')->firstOrFail();
        $product = Product::where('slug', 'bahir-dar-heritage-kemis')->firstOrFail();
        $seller = User::where('email', 'hanna@tanweavers.test')->firstOrFail();

        Sanctum::actingAs($buyer);

        $reviewId = $this->postJson("/api/v1/products/{$product->id}/reviews", [
            'rating' => 5,
            'comment' => 'Beautiful handwork.',
        ])->assertCreated()->json('review.id');

        $this->assertDatabaseHas('reviews', [
            'id' => $reviewId,
            'user_id' => $buyer->id,
            'product_id' => $product->id,
            'rating' => 5,
        ]);

        Sanctum::actingAs($seller);

        $this->getJson('/api/v1/seller/reviews')
            ->assertOk()
            ->assertJsonStructure(['summary' => ['average', 'total'], 'reviews']);

        $this->postJson("/api/v1/seller/reviews/{$reviewId}/reply", [
            'reply' => 'Thank you for supporting our workshop.',
        ])->assertOk();
    }

    public function test_seller_registration_requires_matching_password_confirmation(): void
    {
        $response = $this->postJson('/api/v1/auth/register/seller', [
            'fullName' => 'Test Weaver',
            'email' => 'weaver@example.test',
            'password' => 'password123',
            'password_confirmation' => 'different123',
            'gender' => 'Female',
            'phone' => '0911000000',
            'location' => 'Bahir Dar',
            'shopName' => 'Test Weaving',
            'shopNumber' => 'BW-999',
        ]);

        $response->assertUnprocessable()->assertJsonValidationErrors('password');
    }
}
