<?php

namespace App\Filament\Resources\FurnitureModels;

use App\Filament\Resources\FurnitureModels\Pages\CreateFurnitureModel;
use App\Filament\Resources\FurnitureModels\Pages\EditFurnitureModel;
use App\Filament\Resources\FurnitureModels\Pages\ListFurnitureModels;
use App\Filament\Resources\FurnitureModels\Schemas\FurnitureModelForm;
use App\Filament\Resources\FurnitureModels\Tables\FurnitureModelsTable;
use App\Models\FurnitureModel;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class FurnitureModelResource extends Resource
{
    public static function getModelLabel(): string { return 'Модель мебели'; }
    public static function getPluralModelLabel(): string { return 'Модели мебели'; }
    protected static ?string $model = FurnitureModel::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return FurnitureModelForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return FurnitureModelsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListFurnitureModels::route('/'),
            'create' => CreateFurnitureModel::route('/create'),
            'edit' => EditFurnitureModel::route('/{record}/edit'),
        ];
    }
}
