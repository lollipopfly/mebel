<?php

namespace App\Providers;

use Awcodes\Curator\Facades\Curator;
use Filament\Actions\BulkAction;
use Illuminate\Support\Collection;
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
        Curator::configureDeleteActionsUsing(function ($action): void {
            if ($action instanceof BulkAction) {
                $action->modalDescription(fn (Collection $records): string => "Удалить файлы ({$records->count()})? Если они используются на сайте, изображения перестанут отображаться.");

                return;
            }

            $action->modalDescription('Удалить файл? Если он используется на сайте, изображение перестанет отображаться.');
        });
    }
}
