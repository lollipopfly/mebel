<?php
namespace App\Models;
use Awcodes\Curator\Models\Media;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
class Project extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['specs'=>'array','images'=>'array','published'=>'boolean','indexable'=>'boolean','is_demo'=>'boolean','show_on_home'=>'boolean','is_featured'=>'boolean']; }
    public function categories() { return $this->belongsToMany(Category::class, 'project_category'); }
    public function tags() { return $this->belongsToMany(ProjectTag::class, 'project_project_tag'); }
    public function previewVideo(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'preview_video_id')
            ->where('disk', 'public')->where('visibility', 'public')->where('type', 'video/mp4');
    }

    protected static function booted(): void {
        static::creating(function (Project $project) {
            if (blank($project->kind)) $project->kind = 'kitchen';
        });
        static::updating(function (Project $project) {
            if ($project->isDirty('slug')) Redirect::record('/raboty/'.$project->getOriginal('slug').'/', '/raboty/'.$project->slug.'/');
        });
        static::updated(function (Project $project) {
            if ($project->wasChanged('preview_video_id')) {
                $project->deletePreviewVideoAfterCommit($project->getRawOriginal('preview_video_id'));
            }
        });
        static::saved(fn () => Cache::put('public:version', microtime(true), 120));
        static::deleted(function (Project $project) {
            Cache::put('public:version', microtime(true), 120);
            $project->deletePreviewVideoAfterCommit($project->getRawOriginal('preview_video_id'));
        });
    }

    private function deletePreviewVideoAfterCommit(?int $mediaId): void
    {
        if ($mediaId === null) {
            return;
        }

        $connection = $this->getConnection();
        $connection->afterCommit(function () use ($connection, $mediaId) {
            $connection->transaction(function () use ($mediaId) {
                $media = Media::query()->where('disk', 'public')->where('type', 'video/mp4')
                    ->lockForUpdate()->find($mediaId);

                if ($media === null || $this->newQuery()->where('preview_video_id', $mediaId)->exists()) {
                    return;
                }

                $media->delete();

                if (Storage::disk($media->disk)->exists($media->path)) {
                    Log::warning('Failed to delete project preview video.', ['path' => $media->path]);
                }
            });
        });
    }
}
