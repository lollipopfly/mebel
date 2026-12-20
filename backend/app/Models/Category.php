<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Category extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'blocks' => 'array',
            'published' => 'boolean',
            'indexable' => 'boolean',
            'is_demo' => 'boolean',
        ];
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
