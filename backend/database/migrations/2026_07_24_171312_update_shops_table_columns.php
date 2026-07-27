<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('shops', function (Blueprint $table) {
            if (!Schema::hasColumn('shops', 'name')) {
                $table->string('name')->nullable();
            }
            if (!Schema::hasColumn('shops', 'phone')) {
                $table->string('phone')->nullable();
            }
            if (!Schema::hasColumn('shops', 'description')) {
                $table->text('description')->nullable();
            }
            if (!Schema::hasColumn('shops', 'logo_path')) {
                $table->string('logo_path')->nullable();
            }
            if (!Schema::hasColumn('shops', 'banner_path')) {
                $table->string('banner_path')->nullable();
            }
            if (!Schema::hasColumn('shops', 'social_links')) {
                $table->json('social_links')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('shops', function (Blueprint $table) {
            $table->dropColumn(['name', 'phone', 'description', 'logo_path', 'banner_path', 'social_links']);
        });
    }
};
