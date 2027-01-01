<?php

namespace App\Filament\Resources\Projects\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class ProjectsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultPaginationPageOption(50)
            ->columns([
                TextColumn::make('slug')
                    ->searchable(),
                TextColumn::make('kind')
                    ->label('Направление')
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'kitchen' => 'Кухни',
                        'wardrobe' => 'Шкафы',
                        default => $state,
                    })
                    ->searchable(),
                TextColumn::make('title')
                    ->searchable(),
                ToggleColumn::make('is_featured')
                    ->label('Сверху'),
                TextColumn::make('price')
                    ->money()
                    ->sortable(),
                TextColumn::make('seo_title')
                    ->searchable(),
                IconColumn::make('published')
                    ->boolean(),
                IconColumn::make('show_on_home')
                    ->label('На главной')
                    ->boolean(),
                IconColumn::make('indexable')
                    ->boolean(),
                IconColumn::make('is_demo')
                    ->boolean(),
                TextColumn::make('sort_order')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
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
