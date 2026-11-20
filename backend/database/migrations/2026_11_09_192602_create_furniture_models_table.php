<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('furniture_models', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('kind');
            $table->text('summary');
            $table->json('category_paths')->nullable();
            $table->json('specs')->nullable();
            $table->json('images')->nullable();
            $table->integer('price')->nullable();
            $table->string('price_type')->default('request');
            $table->text('price_includes')->nullable();
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->boolean('published')->default(false);
            $table->boolean('indexable')->default(false);
            $table->boolean('is_demo')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('furniture_models');
    }
};
