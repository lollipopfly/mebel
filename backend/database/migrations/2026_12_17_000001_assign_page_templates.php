<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::table('pages')->where('path', '/')->update(['template' => 'home']);
        DB::table('pages')->where('path', '/o-nas/')->update(['template' => 'about']);
        DB::table('pages')->where('path', '/kontakty/')->update(['template' => 'contacts']);
    }

    public function down(): void
    {
        DB::table('pages')->where('path', '/')->update(['template' => 'category']);
        DB::table('pages')->where('path', '/o-nas/')->update(['template' => 'category']);
        DB::table('pages')->where('path', '/kontakty/')->update(['template' => 'info']);
    }
};
