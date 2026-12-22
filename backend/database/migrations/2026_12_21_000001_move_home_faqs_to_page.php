<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $page = DB::table('pages')->where('path', '/')->first(['id', 'blocks']);

        if ($page) {
            $blocks = json_decode((string) $page->blocks, true);
            $blocks = is_array($blocks) ? $blocks : [];

            if (empty($blocks['faq'])) {
                $faqs = DB::table('faqs')
                    ->where('page_path', '/')
                    ->where('published', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get(['question', 'answer'])
                    ->map(fn ($faq) => ['question' => $faq->question, 'answer' => $faq->answer])
                    ->all();

                if ($faqs) {
                    $blocks['faq'] = $faqs;
                    DB::table('pages')
                        ->where('id', $page->id)
                        ->update(['blocks' => json_encode($blocks, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
                }
            }
        }

        DB::table('faqs')->where('page_path', '/')->delete();
    }

    public function down(): void
    {
    }
};
