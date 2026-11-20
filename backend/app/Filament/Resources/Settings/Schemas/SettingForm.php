<?php

namespace App\Filament\Resources\Settings\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\KeyValue;
use Filament\Schemas\Schema;

class SettingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('key')->label('Ключ настройки')
                    ->required(),
                KeyValue::make('value')->label('Значение')
                    ->required()
                    ->columnSpanFull(),
                Toggle::make('is_demo')->label('Демонстрационные данные')
                    ->required(),
            ]);
    }
}
