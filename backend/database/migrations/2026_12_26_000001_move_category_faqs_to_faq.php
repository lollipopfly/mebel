<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        foreach (DB::table('categories')->get(['id', 'blocks']) as $category) {
            $blocks = json_decode((string) $category->blocks, true);
            $blocks = is_array($blocks) ? $blocks : [];

            if (empty($blocks['faq']) && filled($blocks['question'] ?? null) && filled($blocks['answer'] ?? null)) {
                $blocks['faq'] = [['question' => $blocks['question'], 'answer' => $blocks['answer']]];
                unset($blocks['question'], $blocks['answer']);

                DB::table('categories')
                    ->where('id', $category->id)
                    ->update(['blocks' => json_encode($blocks, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
            }
        }
    }

    public function down(): void
    {
        foreach (DB::table('categories')->get(['id', 'blocks']) as $category) {
            $blocks = json_decode((string) $category->blocks, true);
            $blocks = is_array($blocks) ? $blocks : [];

            if (!empty($blocks['faq']) && empty($blocks['question'])) {
                $first = $blocks['faq'][0] ?? null;
                if ($first) {
                    $blocks['question'] = $first['question'] ?? null;
                    $blocks['answer'] = $first['answer'] ?? null;
                }
                unset($blocks['faq']);

                DB::table('categories')
                    ->where('id', $category->id)
                    ->update(['blocks' => json_encode($blocks, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
            }
        }
    }
};
