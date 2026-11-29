<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Page extends Model {
    protected $guarded = [];
    protected $appends = ['body'];
    protected function casts(): array { return ['blocks'=>'array','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean']; }
    protected function getBodyAttribute(): string {
        return (string) ($this->blocks['body'] ?? '');
    }
    protected function setBodyAttribute(?string $value): void {
        $blocks = $this->blocks ?? [];
        $blocks['body'] = $value ?? '';
        $this->setAttribute('blocks', $blocks);
    }
    protected static function booted(): void {
        static::updating(function (Page $page) {
            if ($page->isDirty('path')) Redirect::record($page->getOriginal('path'), $page->path);
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
