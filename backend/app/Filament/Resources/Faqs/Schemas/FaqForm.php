<?php

namespace App\Filament\Resources\Faqs\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class FaqForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('page_path')->label('Страница')
                    ->required()
                    ->default('/'),
                TextInput::make('question')->label('Вопрос')
                    ->required(),
                Textarea::make('answer')->label('Ответ')
                    ->required()
                    ->columnSpanFull(),
                Toggle::make('published')->label('Опубликовано')
                    ->required(),
                Toggle::make('is_demo')->label('Демонстрационные данные')->default(true),
                TextInput::make('sort_order')->label('Порядок')
                    ->required()
                    ->numeric()
                    ->default(0),
            ]);
    }
}
