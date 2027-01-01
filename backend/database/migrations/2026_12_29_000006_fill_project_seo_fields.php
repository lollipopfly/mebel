<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::table('projects')->where(function ($query) {
            $query->whereNull('seo_title')->orWhere('seo_title', '');
        })->update(['seo_title' => DB::raw('title')]);

        DB::table('projects')->where(function ($query) {
            $query->whereNull('seo_description')->orWhere('seo_description', '');
        })->update(['seo_description' => DB::raw('summary')]);
    }

    public function down(): void
    {
    }
};
