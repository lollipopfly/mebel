<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
class Project extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['specs'=>'array','images'=>'array','price_date'=>'date','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean','show_on_home'=>'boolean','is_featured'=>'boolean']; }
    public function categories() { return $this->belongsToMany(Category::class, 'project_category'); }
    public function tags() { return $this->belongsToMany(ProjectTag::class, 'project_project_tag'); }
    protected static function booted(): void {
        static::creating(function (Project $project) {
            if (blank($project->kind)) $project->kind = 'consultation';
        });
        static::updating(function (Project $project) {
            if ($project->isDirty('slug')) Redirect::record('/raboty/'.$project->getOriginal('slug').'/', '/raboty/'.$project->slug.'/');
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(fn () => Cache::put('public:version', microtime(true), 120));
    }
}
