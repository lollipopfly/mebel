<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Page extends Model {
    protected $guarded = [];
    protected $appends = ['body', 'faq', 'cta_action'];
    protected function casts(): array { return ['blocks'=>'array','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean']; }
    protected function getBodyAttribute(): string {
        return (string) ($this->blocks['body'] ?? '');
    }
    protected function setBodyAttribute(?string $value): void {
        $blocks = $this->blocks ?? [];
        $blocks['body'] = $value ?? '';
        $this->setAttribute('blocks', $blocks);
    }
    protected function getFaqAttribute(): array {
        return (array) ($this->blocks['faq'] ?? []);
    }
    protected function setFaqAttribute(?array $value): void {
        $blocks = array_filter($this->blocks ?? [], fn ($key) => $key !== 'faq', ARRAY_FILTER_USE_KEY);
        $blocks['faq'] = array_values(array_filter((array) $value, fn ($item) => filled($item['question'] ?? null) && filled($item['answer'] ?? null)));
        $this->setAttribute('blocks', $blocks);
    }
    protected function getCtaActionAttribute(): string {
        return (string) ($this->blocks['cta']['action'] ?? 'none');
    }
    protected function setCtaActionAttribute(?string $value): void {
        $blocks = $this->blocks ?? [];
        $action = $value ?: 'none';
        if ($action === 'none') {
            unset($blocks['cta']);
        } else {
            $blocks['cta'] = ['action' => $action];
        }
        $this->setAttribute('blocks', $blocks);
    }
    protected static function booted(): void {
        static::updating(function (Page $page) {
            if ($page->isDirty('path')) {
                $old = $page->getOriginal('path');
                $new = $page->path;
                Redirect::record($old, $new);
                Project::query()->get()->each(function (Project $project) use ($old, $new) {
                    $paths = $project->category_paths ?? [];
                    $updated = array_map(fn ($path) => $path === $old ? $new : $path, $paths);
                    if ($updated !== $paths) $project->update(['category_paths' => $updated]);
                });
            }
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
