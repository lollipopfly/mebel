<?php

namespace App\Filament\Resources\ProjectTags\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;

class ProjectTagForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                TextInput::make('name')->label('Название')->required(),
                                TextInput::make('slug')->label('Код (slug)')
                                    ->required()
                                    ->unique(ignoreRecord: true)
                                    ->helperText('Латиницей, без пробелов. Например: mdf-enamel.'),
                                Select::make('direction')->label('Направление')
                                    ->options([
                                        'all' => 'Все направления',
                                        'kuhni' => 'Кухни',
                                        'shkafy' => 'Шкафы',
                                    ])
                                    ->default('all')
                                    ->required()
                                    ->native(false),
                                TextInput::make('sort_order')->label('Порядок')
                                    ->required()
                                    ->numeric()
                                    ->default(0),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 3]),
                        Grid::make(1)
                            ->schema([
                                Toggle::make('published')->label('Опубликовано')
                                    ->default(true)
                                    ->required(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
