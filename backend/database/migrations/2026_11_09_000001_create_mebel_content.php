<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('pages', function (Blueprint $t) {
            $t->id(); $t->string('path')->unique(); $t->string('slug')->nullable();
            $t->string('parent_path')->nullable(); $t->string('template')->default('category');
            $t->string('title'); $t->string('h1'); $t->text('description');
            $t->text('intro')->nullable(); $t->json('blocks')->nullable(); $t->string('cover')->nullable();
            $t->integer('sort_order')->default(0); $t->boolean('published')->default(false);
            $t->boolean('indexable')->default(false); $t->boolean('is_demo')->default(true);
            $t->timestamps();
        });
        Schema::create('projects', function (Blueprint $t) {
            $t->id(); $t->string('slug')->unique(); $t->string('kind'); $t->string('title');
            $t->text('summary'); $t->text('story')->nullable(); $t->json('category_paths')->nullable();
            $t->json('specs')->nullable(); $t->json('images')->nullable(); $t->integer('price')->nullable();
            $t->string('price_type')->default('historical'); $t->date('price_date')->nullable();
            $t->text('price_includes')->nullable(); $t->string('seo_title')->nullable();
            $t->text('seo_description')->nullable(); $t->boolean('published')->default(false);
            $t->boolean('indexable')->default(false); $t->boolean('is_demo')->default(true);
            $t->integer('sort_order')->default(0); $t->timestamps();
        });
        Schema::create('articles', function (Blueprint $t) {
            $t->id(); $t->string('slug')->unique(); $t->string('title'); $t->text('summary');
            $t->longText('body'); $t->string('cover')->nullable(); $t->string('author')->nullable();
            $t->string('seo_title')->nullable(); $t->text('seo_description')->nullable();
            $t->json('related_paths')->nullable(); $t->boolean('published')->default(false);
            $t->boolean('indexable')->default(false); $t->boolean('is_demo')->default(true);
            $t->timestamp('published_at')->nullable(); $t->timestamps();
        });
        Schema::create('reviews', function (Blueprint $t) {
            $t->id(); $t->string('author'); $t->string('subject'); $t->text('body');
            $t->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $t->boolean('published')->default(false); $t->boolean('is_demo')->default(true);
            $t->integer('sort_order')->default(0); $t->timestamps();
        });
        Schema::create('faqs', function (Blueprint $t) {
            $t->id(); $t->string('page_path')->default('/'); $t->string('question'); $t->text('answer');
            $t->boolean('published')->default(false); $t->integer('sort_order')->default(0); $t->timestamps();
        });
        Schema::create('settings', function (Blueprint $t) {
            $t->id(); $t->string('key')->unique(); $t->json('value'); $t->boolean('is_demo')->default(true); $t->timestamps();
        });
        Schema::create('leads', function (Blueprint $t) {
            $t->id(); $t->uuid('request_id')->unique(); $t->string('contact'); $t->string('contact_method')->default('phone');
            $t->string('kind')->nullable(); $t->string('locality')->nullable(); $t->string('district')->nullable();
            $t->text('message')->nullable(); $t->string('source_path')->nullable(); $t->foreignId('project_id')->nullable();
            $t->json('attachments')->nullable(); $t->string('status')->default('new');
            $t->string('notification_status')->default('not_configured');
            $t->boolean('consent'); $t->string('consent_version'); $t->boolean('is_demo')->default(true);
            $t->timestamps();
        });
        Schema::create('redirects', function (Blueprint $t) {
            $t->id(); $t->string('source_path')->unique(); $t->string('target_path'); $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['redirects', 'leads', 'settings', 'faqs', 'reviews', 'articles', 'projects', 'pages'] as $table) Schema::dropIfExists($table);
    }
};
