<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::table('pages')->where('path', '/raboty/')->exists()) {
            return;
        }

        $now = now();

        DB::table('pages')->insert([
            'path' => '/raboty/',
            'slug' => null,
            'parent_path' => '/',
            'template' => 'works',
            'title' => 'Наши работы — кухни и шкафы на заказ | Mebel',
            'h1' => 'Наши работы',
            'crumb' => 'Наши работы',
            'description' => 'Проекты мебели по размерам для Саратова и Саратовской области.',
            'intro' => 'Кухни и шкафы по индивидуальным размерам. В карточках указаны материалы, габариты и стоимость комплектации.',
            'blocks' => null,
            'cover' => null,
            'sort_order' => 2,
            'published' => true,
            'indexable' => true,
            'is_demo' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    public function down(): void
    {
        DB::table('pages')->where('path', '/raboty/')->where('template', 'works')->delete();
    }
};
