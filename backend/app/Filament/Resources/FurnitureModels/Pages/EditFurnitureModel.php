<?php

namespace App\Filament\Resources\FurnitureModels\Pages;

use App\Filament\Resources\FurnitureModels\FurnitureModelResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditFurnitureModel extends EditRecord
{
    protected static string $resource = FurnitureModelResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
