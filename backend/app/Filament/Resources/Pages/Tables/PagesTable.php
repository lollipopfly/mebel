<?php

namespace App\Filament\Resources\Pages\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PagesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('path')
                    ->searchable(),
                TextColumn::make('slug')
                    ->searchable(),
                TextColumn::make('parent_path')
                    ->searchable(),
                TextColumn::make('template')
                    ->label('Тип страницы')
                    ->formatStateUsing(fn (?string $state): string => [
                        'home' => 'Главная',
                        'category' => 'Страница каталога',
                        'info' => 'Текстовая страница',
                    ][$state] ?? (string) $state)
                    ->searchable(),
                TextColumn::make('title')
                    ->label('SEO Title')
                    ->searchable(),
                TextColumn::make('h1')
                    ->label('H1 на странице')
                    ->searchable(),
                TextColumn::make('cover')
                    ->searchable(),
                TextColumn::make('sort_order')
                    ->numeric()
                    ->sortable(),
                IconColumn::make('published')
                    ->boolean(),
                IconColumn::make('indexable')
                    ->boolean(),
                IconColumn::make('is_demo')
                    ->boolean(),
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
