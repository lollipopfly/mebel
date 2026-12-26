<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->string('icon')->nullable()->after('cover');
        });

        $icons = [
            '/kuhni/uglovye/' => 'corner',
            '/kuhni/pryamye/' => 'straight',
            '/kuhni/malenkie/' => 'compact',
            '/shkafy/kupe/' => 'sliding',
            '/shkafy/vstroennye/' => 'built-in',
            '/shkafy/raspashnye/' => 'hinged',
            '/shkafy/uglovye/' => 'corner',
            '/shkafy/v-prihozhuyu/' => 'hallway',
            '/shkafy/na-balkon/' => 'balcony',
        ];

        foreach ($icons as $path => $icon) {
            DB::table('categories')->where('path', $path)->update(['icon' => $icon]);
        }
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn('icon');
        });
    }
};
