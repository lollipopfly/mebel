<?php

namespace App\Filament\Resources\Categories\Tables;

use App\Models\Category;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class CategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultPaginationPageOption(50)
            ->defaultSort('sort_order')
            ->columns([
                TextColumn::make('path')
                    ->label('Адрес')
                    ->searchable(),
                TextColumn::make('crumb')
                    ->label('Название')
                    ->searchable(),
                TextColumn::make('parent.crumb')
                    ->label('Родитель')
                    ->placeholder('-'),
                TextColumn::make('sort_order')
                    ->label('Порядок')
                    ->numeric()
                    ->sortable(),
                IconColumn::make('published')
                    ->label('Опубликовано')
                    ->boolean(),
                IconColumn::make('indexable')
                    ->label('Индексация')
                    ->boolean(),
                IconColumn::make('is_demo')
                    ->label('Демо')
                    ->boolean(),
                TextColumn::make('updated_at')
                    ->label('Обновлено')
                    ->dateTime()
                    ->sortable(),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make()
                    ->before(function (DeleteAction $action, Category $record) {
                        if ($record->projects()->exists()) {
                            Notification::make()
                                ->danger()
                                ->title('Категория используется проектами')
                                ->body('Сначала отвяжите категорию от проектов.')
                                ->send();
                            $action->cancel();
                        }
                    }),
            ]);
    }
}
