<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        // «Направление» больше не отдельный тип: направление определяется по дочерним страницам.
        DB::table('pages')->where('template', 'direction')->update(['template' => 'category']);

        // Страховка от ручных опечаток, оставшихся в свободном текстовом поле.
        DB::table('pages')
            ->whereNotIn('template', ['home', 'category', 'info'])
            ->update(['template' => 'category']);
    }

    public function down(): void
    {
        // Прежние значения не восстанавливаются: направление вычисляется, а не хранится.
    }
};
