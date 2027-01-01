<?php

namespace App\Providers;

use Awcodes\Curator\Facades\Curator;
use Awcodes\Curator\Models\Media;
use Filament\Actions\BulkAction;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $invalidateVideoCache = static function (Media $media): void {
            if ($media->type === 'video/mp4' || $media->getRawOriginal('type') === 'video/mp4') {
                $media->getConnection()->afterCommit(fn () => Cache::put('public:version', microtime(true), 120));
            }
        };
        Media::updated($invalidateVideoCache);
        Media::deleted($invalidateVideoCache);

        Curator::configureDeleteActionsUsing(function ($action): void {
            if ($action instanceof BulkAction) {
                $action->modalDescription(fn (Collection $records): string => "Удалить файлы ({$records->count()})? Если они используются на сайте, они перестанут отображаться.");

                return;
            }

            $action->modalDescription('Удалить файл? Если он используется на сайте, он перестанет отображаться.');
        });
    }
}
