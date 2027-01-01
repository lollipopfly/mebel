<?php

namespace App\Filament\Resources\Categories\Schemas;

use App\Filament\Forms\Components\ContentAddress;
use App\Filament\Forms\Components\SeoCharacterCount;
use App\Models\Category;
use App\Support\ImageUpload;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;

class CategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        $address = new ContentAddress(
            Category::class,
            'h1',
            'category',
            prefix: fn (Get $get): ?string => Category::find($get('parent_id'))?->path,
            fullPath: true,
        );

        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                $address->source('H1 - заголовок на странице'),
                                $address->input('Адрес категории'),
                                $address->manualState(),
                                $address->pathSlug(),
                                Select::make('parent_id')
                                    ->label('Родительская категория')
                                    ->helperText('Оставьте пустым для верхнего уровня. Поддерживаются два уровня.')
                                    ->options(fn (?Category $record = null): array => Category::query()
                                        ->whereNull('parent_id')
                                        ->when($record, fn ($query) => $query->where('id', '!=', $record->id))
                                        ->orderBy('sort_order')
                                        ->pluck('crumb', 'id')
                                        ->all())
                                    ->native(false)
                                    ->searchable()
                                    ->live()
                                    ->afterStateUpdated($address->suggest(...)),
                                TextInput::make('title')->label('SEO Title')
                                    ->helperText(SeoCharacterCount::title())
                                    ->required(),
                                Textarea::make('description')->label('SEO Description')
                                    ->helperText(SeoCharacterCount::description())
                                    ->required()
                                    ->columnSpanFull(),
                                CuratorPicker::make('cover')->label('Обложка категории')
                                    ->directory('categories')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240),
                                TextInput::make('crumb')->label('Название в хлебных крошках')
                                    ->helperText('Например, «Кухни» или «Угловые кухни».')
                                    ->required(),
                                Select::make('icon')->label('Иконка категории')
                                    ->options([
                                        'corner' => 'Угловая',
                                        'straight' => 'Прямая',
                                        'compact' => 'Компактная',
                                        'sliding' => 'Купе',
                                        'built-in' => 'Встроенная',
                                        'hinged' => 'Распашная',
                                        'hallway' => 'Прихожая',
                                        'balcony' => 'Балкон',
                                    ])
                                    ->helperText('Если не выбрана, используется иконка по адресу категории.')
                                    ->native(false)
                                    ->nullable(),
                                Textarea::make('intro')->label('Вступление')
                                    ->columnSpanFull(),
                                Textarea::make('faq_intro')
                                    ->label('Текст под заголовком FAQ')
                                    ->helperText('Показывается над вопросами. Оставьте пустым для общего текста.')
                                    ->rows(2)
                                    ->columnSpanFull(),
                                Repeater::make('faq')
                                    ->label('Вопросы и ответы')
                                    ->helperText('Показываются на странице между текстом и формой заявки.')
                                    ->schema([
                                        TextInput::make('question')->label('Вопрос')->required(),
                                        RichEditor::make('answer')->label('Ответ')->required()
                                            ->toolbarButtons([
                                                ['bold', 'italic', 'link'],
                                                ['bulletList', 'orderedList'],
                                            ]),
                                    ])
                                    ->defaultItems(0)
                                    ->collapsible()
                                    ->itemLabel(fn (array $state): ?string => $state['question'] ?? null)
                                    ->columnSpanFull(),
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
                                Toggle::make('indexable')->label('Разрешить индексацию')
                                    ->required(),
                                Toggle::make('is_demo')->label('Демонстрационные данные')
                                    ->default(true)
                                    ->required(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
