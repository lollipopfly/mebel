<?php

namespace App\Filament\Resources\Pages\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Repeater;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use App\Support\ImageUpload;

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
                Select::make('template')->label('Тип страницы')
                    ->helperText('Текстовая страница: обычный текст со ссылками, без каталога. Страница каталога: карточки проектов, моделей и разделы под ней.')
                    ->options([
                        'home' => 'Главная',
                        'category' => 'Страница каталога',
                        'info' => 'Текстовая страница',
                    ])
                    ->native(false)
                    ->live()
                    ->required()
                    ->default('category'),
                TextInput::make('title')->label('SEO Title')
                    ->helperText('Заголовок вкладки браузера и страницы в поиске. Не путайте с H1 на самой странице.')
                    ->required(),
                Textarea::make('description')->label('SEO Description')
                    ->helperText('Описание для поисковых систем. Поисковик может использовать его в сниппете.')
                    ->required()
                    ->columnSpanFull(),
                FileUpload::make('cover')->label('Обложка страницы и превью ссылки')
                    ->helperText('На главной влияет только на превью ссылки; на внутренних страницах может показываться и в содержимом.')
                    ->disk('public')->directory('pages')->image()->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240),
                TextInput::make('h1')->label('H1 — заголовок на странице')
                    ->required(),
                Textarea::make('intro')->label('Вступление')
                    ->visible(fn (Get $get): bool => $get('template') !== 'home')
                    ->columnSpanFull(),
                RichEditor::make('body')->label('Текст страницы')
                    ->visible(fn (Get $get): bool => $get('template') === 'info')
                    ->columnSpanFull(),
                Repeater::make('faq')
                    ->label('Вопросы и ответы')
                    ->helperText('Показываются на странице между текстом и формой заявки.')
                    ->schema([
                        TextInput::make('question')->label('Вопрос')->required(),
                        Textarea::make('answer')->label('Ответ')->required()->rows(3),
                    ])
                    ->defaultItems(0)
                    ->collapsible()
                    ->itemLabel(fn (array $state): ?string => $state['question'] ?? null)
                    ->visible(fn (Get $get): bool => $get('template') === 'info')
                    ->columnSpanFull(),
                KeyValue::make('blocks')->label('Содержимое блоков')
                    ->visible(fn (Get $get): bool => $get('template') !== 'info')
                    ->columnSpanFull(),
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
