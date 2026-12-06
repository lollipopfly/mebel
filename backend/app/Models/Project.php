<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Project extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['category_paths'=>'array','specs'=>'array','images'=>'array','price_date'=>'date','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean','show_on_home'=>'boolean']; }
    protected static function booted(): void {
        static::updating(function (Project $project) {
            if ($project->isDirty('slug')) Redirect::record('/raboty/'.$project->getOriginal('slug').'/', '/raboty/'.$project->slug.'/');
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
