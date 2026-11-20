<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class FurnitureModel extends Model
{
    protected $guarded = [];
    protected function casts(): array { return ['category_paths'=>'array','specs'=>'array','images'=>'array','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean']; }
    protected static function booted(): void {
        static::updating(function (FurnitureModel $model) {
            if ($model->isDirty('slug')) Redirect::record('/modeli/'.$model->getOriginal('slug').'/', '/modeli/'.$model->slug.'/');
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
