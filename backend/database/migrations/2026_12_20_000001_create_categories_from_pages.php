<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('parent_id')->nullable()->index();
            $table->string('path')->unique();
            $table->string('slug')->nullable();
            $table->string('title');
            $table->string('h1');
            $table->string('crumb');
            $table->text('description');
            $table->text('intro')->nullable();
            $table->json('blocks')->nullable();
            $table->string('cover')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('published')->default(false);
            $table->boolean('indexable')->default(false);
            $table->boolean('is_demo')->default(true);
            $table->timestamps();
        });

        Schema::create('project_category', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->unique(['project_id', 'category_id']);
        });

        $oldPages = DB::table('pages')->where('template', 'category')->orderBy('sort_order')->orderBy('id')->get();
        $idByPath = [];

        foreach ($oldPages as $page) {
            $id = DB::table('categories')->insertGetId([
                'parent_id' => null,
                'path' => $page->path,
                'slug' => $page->slug,
                'title' => $page->title,
                'h1' => $page->h1,
                'crumb' => $page->crumb,
                'description' => $page->description,
                'intro' => $page->intro,
                'blocks' => $page->blocks,
                'cover' => $page->cover,
                'sort_order' => $page->sort_order,
                'published' => $page->published,
                'indexable' => $page->indexable,
                'is_demo' => $page->is_demo,
                'created_at' => $page->created_at,
                'updated_at' => $page->updated_at,
            ]);
            $idByPath[$page->path] = $id;
        }

        foreach ($oldPages as $page) {
            $parentId = $page->parent_path && $page->parent_path !== '/' && isset($idByPath[$page->parent_path])
                ? $idByPath[$page->parent_path]
                : null;

            if ($parentId !== null) {
                DB::table('categories')->where('id', $idByPath[$page->path])->update(['parent_id' => $parentId]);
            }
        }

        foreach (DB::table('projects')->get(['id', 'category_paths']) as $project) {
            $paths = json_decode((string) $project->category_paths, true) ?: [];

            foreach ($paths as $path) {
                if (isset($idByPath[$path])) {
                    DB::table('project_category')->insertOrIgnore([
                        'project_id' => $project->id,
                        'category_id' => $idByPath[$path],
                    ]);
                }
            }
        }

        if ($oldPages->isNotEmpty()) {
            DB::table('pages')->where('template', 'category')->delete();
        }

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn('category_paths');
        });
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->json('category_paths')->nullable();
        });

        if (Schema::hasTable('categories')) {
            $categories = DB::table('categories')->orderBy('sort_order')->orderBy('id')->get();
            $pathById = $categories->pluck('path', 'id');

            foreach ($categories as $category) {
                $parentPath = $category->parent_id && isset($pathById[$category->parent_id])
                    ? $pathById[$category->parent_id]
                    : '/';

                DB::table('pages')->insert([
                    'path' => $category->path,
                    'slug' => $category->slug,
                    'parent_path' => $parentPath,
                    'template' => 'category',
                    'title' => $category->title,
                    'h1' => $category->h1,
                    'crumb' => $category->crumb,
                    'description' => $category->description,
                    'intro' => $category->intro,
                    'blocks' => $category->blocks,
                    'cover' => $category->cover,
                    'sort_order' => $category->sort_order,
                    'published' => $category->published,
                    'indexable' => $category->indexable,
                    'is_demo' => $category->is_demo,
                    'created_at' => $category->created_at,
                    'updated_at' => $category->updated_at,
                ]);
            }

            foreach (DB::table('projects')->get(['id']) as $project) {
                $paths = DB::table('project_category')
                    ->join('categories', 'categories.id', '=', 'project_category.category_id')
                    ->where('project_category.project_id', $project->id)
                    ->pluck('categories.path')
                    ->all();

                DB::table('projects')->where('id', $project->id)->update([
                    'category_paths' => json_encode($paths, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                ]);
            }
        }

        Schema::dropIfExists('project_category');
        Schema::dropIfExists('categories');
    }
};
