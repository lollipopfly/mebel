<?php

namespace App\Filament\Resources\ProjectTags\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class ProjectTagsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultPaginationPageOption(50)
            ->columns([
                TextColumn::make('name')->label('Название')->searchable(),
                TextColumn::make('slug')->label('Код')->searchable(),
                TextColumn::make('direction')->label('Направление'),
                TextColumn::make('sort_order')->label('Порядок')->numeric()->sortable(),
                IconColumn::make('published')->label('Опубликовано')->boolean(),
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
