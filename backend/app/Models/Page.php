<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Page extends Model {
    protected $guarded = [];
    protected $appends = ['body', 'faq', 'faq_intro', 'cta_action'];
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
    protected function getFaqIntroAttribute(): ?string {
        return $this->blocks['faq_intro'] ?? null;
    }
    protected function setFaqIntroAttribute(?string $value): void {
        $blocks = $this->blocks ?? [];
        if (filled($value)) {
            $blocks['faq_intro'] = $value;
        } else {
            unset($blocks['faq_intro']);
        }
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
            if ($page->isDirty('path')) Redirect::record($page->getOriginal('path'), $page->path);
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
