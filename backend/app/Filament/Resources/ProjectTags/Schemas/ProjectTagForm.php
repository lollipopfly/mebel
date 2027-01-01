<?php

namespace App\Filament\Resources\ProjectTags\Schemas;

use App\Filament\Forms\Components\ContentAddress;
use App\Models\ProjectTag;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;

class ProjectTagForm
{
    public static function nameAndCodeFields(): array
    {
        $code = new ContentAddress(ProjectTag::class, 'name', 'tag');

        return [
            $code->source('Название'),
            $code->input('Код тега'),
            $code->manualState(),
        ];
    }

    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                ...self::nameAndCodeFields(),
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
