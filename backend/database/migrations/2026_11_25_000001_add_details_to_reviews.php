<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->string('city')->nullable()->after('author');
            $table->string('avatar')->nullable()->after('city');
            $table->unsignedTinyInteger('rating')->default(5)->after('avatar');
        });

        foreach ([
            'Анна К.' => 'Саратов',
            'Дмитрий М.' => 'Энгельс',
            'Елена С.' => 'Балаково',
        ] as $author => $city) {
            DB::table('reviews')
                ->where('is_demo', true)
                ->where('author', $author)
                ->whereNull('city')
                ->update(['city' => $city, 'rating' => 5]);
        }

        Cache::put('public:version', microtime(true), 120);
    }

    public function down(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropColumn(['city', 'avatar', 'rating']);
        });
    }
};
