<?php

namespace App\Filament\Resources\Projects\Schemas;

use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Repeater;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Filament\Forms\Components\Select;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use App\Models\Category;
use App\Support\ImageUpload;

class ProjectForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                Grid::make(3)->schema([
                                    TextInput::make('slug')->label('Адрес (slug)')
                                        ->required(),
                                    TextInput::make('title')->label('Заголовок')
                                        ->required(),
                                    TextInput::make('sort_order')->label('Порядок')
                                        ->required()
                                        ->numeric()
                                        ->default(0),
                                ])->columnSpanFull(),
                                Select::make('categories')
                                    ->label('Категории')
                                    ->relationship('categories', 'crumb', modifyQueryUsing: fn ($query) => $query->with('parent'))
                                    ->getOptionLabelFromRecordUsing(fn (Category $record): string => $record->parent ? '— '.$record->crumb : $record->crumb)
                                    ->multiple()
                                    ->searchable()
                                    ->preload()
                                    ->native(false)
                                    ->helperText('Можно выбрать несколько категорий. Родительская категория подтягивает проекты подкатегорий автоматически.')
                                    ->columnSpanFull(),
                                Select::make('tags')
                                    ->label('Теги фильтра')
                                    ->relationship('tags', 'name')
                                    ->multiple()
                                    ->searchable()
                                    ->preload()
                                    ->native(false)
                                    ->createOptionForm([
                                        TextInput::make('name')->label('Название')->required(),
                                        TextInput::make('slug')->label('Код (slug)')
                                            ->required()
                                            ->unique(table: 'project_tags', column: 'slug')
                                            ->helperText('Латиницей, без пробелов.'),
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
                                            ->numeric()
                                            ->default(0),
                                        Toggle::make('published')->label('Опубликовано')
                                            ->default(true),
                                    ])
                                    ->helperText('Используются для фильтрации на главных страницах направлений.')
                                    ->columnSpanFull(),
                                TextInput::make('price_type')->label('Тип цены')
                                    ->required()
                                    ->default('historical'),
                                Grid::make(2)->schema([
                                    Textarea::make('summary')->label('Краткое описание')
                                        ->required(),
                                    Textarea::make('story')->label('История проекта'),
                                ])->columnSpanFull(),
                                KeyValue::make('specs')->label('Характеристики')
                                    ->columnSpanFull(),
                                Repeater::make('images')->label('Фотографии')->schema([
                                    CuratorPicker::make('src')->label('Фото')->directory('projects')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240)->required(),
                                    TextInput::make('alt')->label('Описание фото')->required(),
                                    TextInput::make('caption')->label('Подпись'),
                                ])->columnSpanFull(),
                                TextInput::make('price')->label('Цена')
                                    ->numeric()
                                    ->prefix('₽'),
                                DatePicker::make('price_date')->label('Дата цены'),
                                Textarea::make('price_includes')->label('Что входит в цену')
                                    ->columnSpanFull(),
                                TextInput::make('seo_title')->label('SEO заголовок'),
                                Textarea::make('seo_description')->label('SEO описание')
                                    ->columnSpanFull(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 3]),
                        Grid::make(1)
                            ->schema([
                                Toggle::make('published')->label('Опубликовано')
                                    ->required(),
                                Toggle::make('indexable')->label('Разрешить индексацию')
                                    ->required(),
                                Toggle::make('is_demo')->label('Демонстрационные данные')
                                    ->required(),
                                Toggle::make('show_on_home')
                                    ->label('Показывать на главной')
                                    ->helperText('Показываются в блоке проектов на главной, максимум 6.')
                                    ->default(false),
                                Toggle::make('is_featured')
                                    ->label('Показывать сверху в разделе «Наши работы»')
                                    ->helperText('Закреплённые проекты идут первыми, порядок среди них задаёт поле «Порядок».')
                                    ->default(false),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
