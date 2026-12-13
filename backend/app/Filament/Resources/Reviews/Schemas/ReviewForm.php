<?php

namespace App\Filament\Resources\Reviews\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Schemas\Schema;
use App\Support\ImageUpload;

class ReviewForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('author')->label('Автор')
                    ->required(),
                TextInput::make('city')->label('Город или населённый пункт'),
                FileUpload::make('avatar')->label('Аватар')->disk('public')->directory('reviews')->image()->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(5120),
                TextInput::make('subject')->label('Предмет отзыва')
                    ->required(),
                Select::make('rating')->label('Оценка')
                    ->options([
                        5 => '5 звёзд',
                        4 => '4 звезды',
                        3 => '3 звезды',
                        2 => '2 звезды',
                        1 => '1 звезда',
                    ])
                    ->default(5)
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
