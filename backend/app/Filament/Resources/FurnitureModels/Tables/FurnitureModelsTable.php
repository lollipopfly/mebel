<?php

namespace App\Filament\Resources\FurnitureModels\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\{TextColumn, IconColumn};
use Filament\Tables\Table;

class FurnitureModelsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')->label('Название')->searchable(),
                TextColumn::make('kind')->label('Тип мебели'),
                TextColumn::make('price')->label('Цена')->money('RUB'),
                IconColumn::make('published')->label('Опубликовано')->boolean(),
                IconColumn::make('is_demo')->label('Демо')->boolean(),
                TextColumn::make('updated_at')->label('Обновлено')->dateTime()->sortable(),
            ])
            ->filters([
                //
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
