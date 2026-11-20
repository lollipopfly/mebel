<?php

namespace App\Filament\Resources\Pages\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\FileUpload;
use Filament\Schemas\Schema;

class PageForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('path')->label('Адрес страницы')
                    ->required(),
                TextInput::make('slug')->label('Адрес (slug)'),
                TextInput::make('parent_path')->label('Родительский раздел'),
                TextInput::make('template')->label('Шаблон')
                    ->required()
                    ->default('category'),
                TextInput::make('title')->label('Заголовок')
                    ->required(),
                TextInput::make('h1')
                    ->required(),
                Textarea::make('description')->label('Описание для поиска')
                    ->required()
                    ->columnSpanFull(),
                Textarea::make('intro')->label('Вступление')
                    ->columnSpanFull(),
                KeyValue::make('blocks')->label('Содержимое блоков')
                    ->columnSpanFull(),
                FileUpload::make('cover')->label('Обложка')->disk('public')->directory('pages')->image()->maxSize(10240),
                TextInput::make('sort_order')->label('Порядок')
                    ->required()
                    ->numeric()
                    ->default(0),
                Toggle::make('published')->label('Опубликовано')
                    ->required(),
                Toggle::make('indexable')->label('Разрешить индексацию')
                    ->required(),
                Toggle::make('is_demo')->label('Демонстрационные данные')
                    ->required(),
            ]);
    }
}
