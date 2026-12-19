<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('pages', function (Blueprint $table) {
            $table->string('crumb')->default('')->after('h1');
        });

        $labels = [
            '/' => 'Главная',
            '/kuhni/' => 'Кухни',
            '/kuhni/malenkie/' => 'Маленькие кухни',
            '/kuhni/pryamye/' => 'Прямые кухни',
            '/kuhni/uglovye/' => 'Угловые кухни',
            '/shkafy/' => 'Шкафы',
            '/shkafy/kupe/' => 'Шкафы-купе',
            '/shkafy/na-balkon/' => 'Шкафы на балкон',
            '/shkafy/raspashnye/' => 'Распашные шкафы',
            '/shkafy/uglovye/' => 'Угловые шкафы',
            '/shkafy/v-prihozhuyu/' => 'Шкафы в прихожую',
            '/shkafy/vstroennye/' => 'Встроенные шкафы',
            '/o-nas/' => 'О нас',
            '/zamer/' => 'Замер',
            '/dostavka-i-sborka/' => 'Доставка и сборка',
            '/kontakty/' => 'Контакты',
            '/otzyvy/' => 'Отзывы',
            '/privacy/' => 'Политика конфиденциальности',
            '/consent/' => 'Согласие',
        ];

        foreach (DB::table('pages')->get(['id', 'path', 'h1']) as $page) {
            DB::table('pages')
                ->where('id', $page->id)
                ->update(['crumb' => $labels[$page->path] ?? $page->h1]);
        }
    }

    public function down(): void
    {
        Schema::table('pages', function (Blueprint $table) {
            $table->dropColumn('crumb');
        });
    }
};
