<?php

namespace App\Filament\Resources\FurnitureModels\Pages;

use App\Filament\Resources\FurnitureModels\FurnitureModelResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListFurnitureModels extends ListRecords
{
    protected static string $resource = FurnitureModelResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
