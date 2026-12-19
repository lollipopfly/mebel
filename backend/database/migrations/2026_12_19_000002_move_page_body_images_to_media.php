<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $mediaUrl = rtrim(url('/media'), '/').'/';

        foreach (DB::table('pages')->get(['id', 'blocks']) as $page) {
            $blocks = json_decode((string) $page->blocks, true);

            if (! is_array($blocks) || ! is_string($blocks['body'] ?? null)) {
                continue;
            }

            $body = preg_replace('#https?://[^"\'\s<>]+/storage/#', $mediaUrl, $blocks['body']);

            if ($body === $blocks['body']) {
                continue;
            }

            $blocks['body'] = $body;

            DB::table('pages')
                ->where('id', $page->id)
                ->update(['blocks' => json_encode($blocks, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        }
    }

    public function down(): void
    {
    }
};
