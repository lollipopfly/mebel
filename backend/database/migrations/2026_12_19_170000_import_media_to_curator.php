<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

return new class extends Migration {
    private array $imported = [];

    public function up(): void
    {
        $disk = Storage::disk('public');

        foreach ($disk->allFiles() as $path) {
            if (basename($path) === '.gitignore') {
                continue;
            }

            $this->ensureMedia($path);
        }

        foreach (DB::table('pages')->get(['id', 'cover', 'blocks']) as $page) {
            $cover = $this->mediaIdFromValue($page->cover);
            $blocks = json_decode((string) $page->blocks, true) ?: [];

            if (is_string($blocks['body'] ?? null)) {
                $blocks['body'] = $this->replaceBodyImages($blocks['body']);
            }

            DB::table('pages')->where('id', $page->id)->update([
                'cover' => $cover ?? $page->cover,
                'blocks' => json_encode($blocks, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);
        }

        foreach (DB::table('articles')->get(['id', 'cover', 'body']) as $article) {
            $cover = $this->mediaIdFromValue($article->cover);
            $body = is_string($article->body) ? $this->replaceBodyImages($article->body) : $article->body;

            DB::table('articles')->where('id', $article->id)->update([
                'cover' => $cover ?? $article->cover,
                'body' => $body,
            ]);
        }

        foreach (DB::table('reviews')->get(['id', 'avatar']) as $review) {
            $avatar = $this->mediaIdFromValue($review->avatar);

            if ($avatar !== null) {
                DB::table('reviews')->where('id', $review->id)->update(['avatar' => $avatar]);
            }
        }

        foreach (['projects', 'furniture_models'] as $table) {
            foreach (DB::table($table)->get(['id', 'images']) as $record) {
                $images = json_decode((string) $record->images, true);

                if (! is_array($images)) {
                    continue;
                }

                $changed = false;

                foreach ($images as &$image) {
                    if (! is_array($image) || ! array_key_exists('src', $image)) {
                        continue;
                    }

                    $mediaId = $this->mediaIdFromValue($image['src']);

                    if ($mediaId === null) {
                        continue;
                    }

                    $image['src'] = $mediaId;
                    $changed = true;

                    if (filled($image['alt'] ?? null)) {
                        DB::table('curator')->where('id', $mediaId)->whereNull('alt')->update(['alt' => $image['alt']]);
                    }
                }

                unset($image);

                if ($changed) {
                    DB::table($table)->where('id', $record->id)->update([
                        'images' => json_encode($images, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
    }

    private function mediaIdFromValue(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_int($value) || (is_string($value) && ctype_digit($value))) {
            return DB::table('curator')->where('id', (int) $value)->value('id');
        }

        if (! is_string($value)) {
            return null;
        }

        $path = $this->normalizePath($value);

        if ($path === null) {
            return null;
        }

        return $this->ensureMedia($path);
    }

    private function normalizePath(string $value): ?string
    {
        $value = trim($value);

        if (preg_match('#/media/(.+)$#', $value, $matches)) {
            return ltrim(rawurldecode($matches[1]), '/');
        }

        if (preg_match('#/storage/(.+)$#', $value, $matches)) {
            return ltrim(rawurldecode($matches[1]), '/');
        }

        if (str_starts_with($value, '/images/')) {
            return $this->importFrontendImage($value);
        }

        if (str_starts_with($value, '/')) {
            return null;
        }

        return ltrim($value, '/');
    }

    private function ensureMedia(string $path): ?int
    {
        if (isset($this->imported[$path])) {
            return $this->imported[$path];
        }

        $existing = DB::table('curator')->where('disk', 'public')->where('path', $path)->value('id');

        if ($existing) {
            return $this->imported[$path] = (int) $existing;
        }

        $disk = Storage::disk('public');

        if (! $disk->exists($path)) {
            return null;
        }

        $directory = dirname($path);
        $directory = $directory === '.' ? null : $directory;
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $baseName = pathinfo($path, PATHINFO_FILENAME);
        $name = $baseName;

        for ($attempt = 2; DB::table('curator')->where('disk', 'public')->where('directory', $directory)->where('name', $name)->exists(); $attempt++) {
            $name = $baseName.'-'.$extension.($attempt > 2 ? '-'.$attempt : '');
        }

        $absolute = $disk->path($path);
        $dimensions = @getimagesize($absolute);
        $size = @filesize($absolute);
        $mime = $disk->mimeType($path) ?: 'application/octet-stream';

        $id = DB::table('curator')->insertGetId([
            'disk' => 'public',
            'directory' => $directory,
            'visibility' => 'public',
            'name' => $name,
            'path' => $path,
            'width' => $dimensions[0] ?? null,
            'height' => $dimensions[1] ?? null,
            'size' => $size ?: null,
            'type' => $mime,
            'ext' => $extension,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return $this->imported[$path] = (int) $id;
    }

    private function importFrontendImage(string $value): ?string
    {
        $source = base_path('../frontend/public').'/'.ltrim($value, '/');

        if (! is_file($source)) {
            return null;
        }

        $path = 'imported/'.basename($value);
        $disk = Storage::disk('public');

        if (! $disk->exists($path)) {
            $disk->put($path, file_get_contents($source));
        }

        return $path;
    }

    private function replaceBodyImages(string $html): string
    {
        return preg_replace_callback('#<img\b[^>]*>#i', function (array $matches): string {
            $tag = $matches[0];
            $dataId = $this->attribute($tag, 'data-id');
            $src = $this->attribute($tag, 'src');
            $mediaId = $this->mediaIdFromValue($dataId) ?? $this->mediaIdFromValue($src);

            if ($mediaId === null) {
                return $tag;
            }

            $path = DB::table('curator')->where('id', $mediaId)->value('path');
            $url = rtrim(url('/media'), '/').'/'.ltrim((string) $path, '/');

            if ($dataId !== null && preg_match('/\bdata-id=(["\']).*?\1/i', $tag)) {
                $tag = preg_replace('/\bdata-id=(["\']).*?\1/i', 'data-id="'.$mediaId.'"', $tag, 1);
            } elseif (! preg_match('/\bdata-id=/i', $tag)) {
                $tag = preg_replace('/^<img\b/i', '<img data-id="'.$mediaId.'"', $tag, 1);
            }

            if ($src !== null && preg_match('/\bsrc=(["\']).*?\1/i', $tag)) {
                $tag = preg_replace('/\bsrc=(["\']).*?\1/i', 'src="'.e($url).'"', $tag, 1);
            } elseif (! preg_match('/\bsrc=/i', $tag)) {
                $tag = preg_replace('/^<img\b/i', '<img src="'.e($url).'"', $tag, 1);
            }

            return $tag;
        }, $html) ?? $html;
    }

    private function attribute(string $tag, string $name): ?string
    {
        if (! preg_match('/\b'.preg_quote($name, '/').'=(["\'])(.*?)\1/i', $tag, $matches)) {
            return null;
        }

        return html_entity_decode($matches[2], ENT_QUOTES | ENT_HTML5);
    }
};
