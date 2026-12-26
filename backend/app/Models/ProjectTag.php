<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class ProjectTag extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['published' => 'boolean'];
    }

    public function projects()
    {
        return $this->belongsToMany(Project::class, 'project_project_tag');
    }

    protected static function booted(): void
    {
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
