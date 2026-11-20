<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Article extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['related_paths'=>'array','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean','published_at'=>'datetime']; }
    protected static function booted(): void {
        static::updating(function (Article $article) {
            if ($article->isDirty('slug')) Redirect::record('/blog/'.$article->getOriginal('slug').'/', '/blog/'.$article->slug.'/');
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
