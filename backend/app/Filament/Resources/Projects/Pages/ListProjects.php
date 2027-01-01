<?php

namespace App\Filament\Resources\Projects\Pages;

use App\Filament\Resources\Projects\ProjectResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Database\Eloquent\Builder;

class ListProjects extends ListRecords
{
    protected static string $resource = ProjectResource::class;

    protected function getTableQuery(): Builder
    {
        return parent::getTableQuery()
            ->where('kind', $this->activeTab === 'wardrobe' ? 'wardrobe' : 'kitchen');
    }

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make()
                ->url(fn (): string => static::getResource()::getUrl('create', ['kind' => $this->activeTab ?: 'kitchen'])),
        ];
    }
}
