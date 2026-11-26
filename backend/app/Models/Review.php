<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Review extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['rating'=>'integer','published'=>'boolean','is_demo'=>'boolean']; }
    protected static function booted(): void {
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
