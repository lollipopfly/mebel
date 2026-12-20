<?php

namespace App\Filament\Resources\Reviews\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Filament\Forms\Components\Select;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use App\Support\ImageUpload;

class ReviewForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                TextInput::make('author')->label('Автор')
                                    ->required(),
                                TextInput::make('city')->label('Город или населённый пункт'),
                                CuratorPicker::make('avatar')->label('Аватар')->directory('reviews')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(5120),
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
                                Toggle::make('is_demo')->label('Демонстрационные данные')
                                    ->required(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
