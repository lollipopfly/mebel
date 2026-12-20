<?php

namespace App\Filament\Resources\Faqs\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;

class FaqForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                TextInput::make('page_path')->label('Страница')
                                    ->required()
                                    ->default('/'),
                                TextInput::make('question')->label('Вопрос')
                                    ->required(),
                                Textarea::make('answer')->label('Ответ')
                                    ->required()
                                    ->columnSpanFull(),
                                TextInput::make('sort_order')->label('Порядок')
                                    ->required()
                                    ->numeric()
                                    ->default(0),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 3]),
                        Grid::make(1)
                            ->schema([
                                Toggle::make('published')->label('Опубликовано')
                                    ->required(),
                                Toggle::make('is_demo')->label('Демонстрационные данные')->default(true),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
