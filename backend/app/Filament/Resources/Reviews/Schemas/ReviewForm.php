<?php

namespace App\Filament\Resources\Reviews\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class ReviewForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('author')->label('Автор')
                    ->required(),
                TextInput::make('subject')->label('Предмет отзыва')
                    ->required(),
                Textarea::make('body')->label('Текст')
                    ->required()
                    ->columnSpanFull(),
                TextInput::make('project_id')->label('Проект')
                    ->numeric(),
                Toggle::make('published')->label('Опубликовано')
                    ->required(),
                Toggle::make('is_demo')->label('Демонстрационные данные')
                    ->required(),
                TextInput::make('sort_order')->label('Порядок')
                    ->required()
                    ->numeric()
                    ->default(0),
            ]);
    }
}
