<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Category extends Model
{
    protected $guarded = [];

    protected $appends = ['faq', 'faq_intro'];

    protected function casts(): array
    {
        return [
            'blocks' => 'array',
            'published' => 'boolean',
            'indexable' => 'boolean',
            'is_demo' => 'boolean',
        ];
    }

    protected function getFaqAttribute(): array
    {
        return (array) ($this->blocks['faq'] ?? []);
    }

    protected function setFaqAttribute(?array $value): void
    {
        $blocks = array_filter($this->blocks ?? [], fn ($key) => $key !== 'faq', ARRAY_FILTER_USE_KEY);
        $blocks['faq'] = array_values(array_filter((array) $value, fn ($item) => filled($item['question'] ?? null) && filled($item['answer'] ?? null)));
        $this->setAttribute('blocks', $blocks);
    }

    protected function getFaqIntroAttribute(): ?string
    {
        return $this->blocks['faq_intro'] ?? null;
    }

    protected function setFaqIntroAttribute(?string $value): void
    {
        $blocks = $this->blocks ?? [];
        if (filled($value)) {
            $blocks['faq_intro'] = $value;
        } else {
            unset($blocks['faq_intro']);
        }
        $this->setAttribute('blocks', $blocks);
    }

    public function parent()
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function projects()
    {
        return $this->belongsToMany(Project::class, 'project_category');
    }

    protected static function booted(): void
    {
        static::updating(function (Category $category) {
            if ($category->isDirty('path')) {
                Redirect::record($category->getOriginal('path'), $category->path);
            }
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
