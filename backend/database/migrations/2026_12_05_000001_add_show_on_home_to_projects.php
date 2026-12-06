<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->boolean('show_on_home')->default(false)->index();
        });

        $featuredIds = collect(['kitchen', 'wardrobe'])->flatMap(
            fn (string $kind) => DB::table('projects')
                ->where('kind', $kind)
                ->where('published', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->limit(3)
                ->pluck('id')
                ->all(),
        );

        if ($featuredIds->isNotEmpty()) {
            DB::table('projects')->whereIn('id', $featuredIds)->update(['show_on_home' => true]);
        }
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropIndex(['show_on_home']);
            $table->dropColumn('show_on_home');
        });
    }
};
