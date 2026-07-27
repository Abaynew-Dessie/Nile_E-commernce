<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Add Payout fields to users table
        Schema::table('users', function (Blueprint $table) {
            $table->string('payout_method')->nullable()->default('telebirr');
            $table->string('payout_account_name')->nullable();
            $table->string('payout_account_number')->nullable();
        });

        // 2. Ensure shops table exists
        if (!Schema::hasTable('shops')) {
            Schema::create('shops', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->onDelete('cascade');
                $table->string('name');
                $table->string('phone')->nullable();
                $table->string('location')->nullable();
                $table->text('description')->nullable();
                $table->string('logo_path')->nullable();
                $table->string('banner_path')->nullable();
                $table->json('social_links')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['payout_method', 'payout_account_name', 'payout_account_number']);
        });
        Schema::dropIfExists('shops');
    }
};
