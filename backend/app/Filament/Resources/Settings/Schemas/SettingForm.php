<?php

namespace App\Filament\Resources\Settings\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\KeyValue;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;

class SettingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                TextInput::make('key')->label('Ключ настройки')
                                    ->required(),
                                KeyValue::make('value')->label('Значение')
                                    ->required()
                                    ->columnSpanFull(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 3]),
                        Grid::make(1)
                            ->schema([
                                Toggle::make('is_demo')->label('Демонстрационные данные')
                                    ->required(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
