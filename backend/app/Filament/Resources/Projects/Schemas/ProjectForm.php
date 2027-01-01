<?php

namespace App\Filament\Resources\Projects\Schemas;

use App\Filament\Forms\Components\ContentAddress;
use App\Filament\Forms\Components\SeoCharacterCount;
use App\Filament\Resources\ProjectTags\Schemas\ProjectTagForm;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Repeater;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Awcodes\Curator\Models\Media;
use Awcodes\Curator\Support\MediaScope;
use Closure;
use Filament\Forms\Components\Select;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use App\Models\Category;
use App\Models\Project;
use App\Support\ImageUpload;
use App\Support\ProjectSpecs;

class ProjectForm
{
    private static function isKitchen(?Project $record): bool
    {
        return ($record?->kind ?? (request()->query('kind') === 'wardrobe' ? 'wardrobe' : 'kitchen')) === 'kitchen';
    }

    public static function configure(Schema $schema): Schema
    {
        $address = new ContentAddress(Project::class, 'title', 'project', '/raboty/');

        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                $address->source('Заголовок'),
                                $address->manualState(),
                                Grid::make(2)->schema([
                                    $address->input('Адрес проекта')->prefix('/raboty/')->suffix('/'),
                                    TextInput::make('sort_order')->label('Порядок')
                                        ->required()
                                        ->numeric()
                                        ->default(0),
                                ])->columnSpanFull(),
                                Grid::make(2)->schema([
                                    Select::make('categories')
                                        ->label('Категории')
                                        ->relationship('categories', 'crumb', modifyQueryUsing: fn ($query) => $query->with('parent'))
                                        ->getOptionLabelFromRecordUsing(fn (Category $record): string => $record->parent ? '— '.$record->crumb : $record->crumb)
                                        ->multiple()
                                        ->searchable()
                                        ->preload()
                                        ->native(false)
                                        ->helperText('Можно выбрать несколько категорий. Родительская категория подтягивает проекты подкатегорий автоматически.'),
                                    Select::make('tags')
                                        ->label('Теги фильтра')
                                        ->relationship('tags', 'name')
                                        ->multiple()
                                        ->searchable()
                                        ->preload()
                                        ->native(false)
                                        ->createOptionForm([
                                            ...ProjectTagForm::nameAndCodeFields(),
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
                                        ->helperText('Используются для фильтрации на главных страницах направлений.'),
                                ])->columnSpanFull(),
                                Grid::make(2)->schema([
                                    Textarea::make('summary')->label('Краткое описание')
                                        ->required(),
                                    Textarea::make('story')->label('История проекта'),
                                ])->columnSpanFull(),
                                Section::make('SEO')
                                    ->schema([
                                        TextInput::make('seo_title')->label('Title')
                                            ->helperText(SeoCharacterCount::title())
                                            ->required(),
                                        Textarea::make('seo_description')->label('Description')
                                            ->helperText(SeoCharacterCount::description())
                                            ->required(),
                                    ])
                                    ->extraAttributes(['class' => 'rounded-xl bg-gray-50 p-4 ring-1 ring-gray-950/5 dark:bg-white/5 dark:ring-white/10'])
                                    ->columnSpanFull(),
                                Section::make('Характеристики')
                                    ->schema([
                                        TextInput::make('price')->label('Цена')
                                            ->numeric()
                                            ->prefix('₽'),
                                        Select::make('kitchen_size')
                                            ->label('Размер')
                                            ->options(array_combine(ProjectSpecs::SIZES, ProjectSpecs::SIZES))
                                            ->placeholder('Не выбрано')
                                            ->native(false)
                                            ->visible(fn (?Project $record): bool => self::isKitchen($record))
                                            ->columnSpanFull(),
                                        Select::make('kitchen_facade_material')
                                            ->label('Материал фасада')
                                            ->options(array_combine(ProjectSpecs::FACADE_MATERIALS, ProjectSpecs::FACADE_MATERIALS))
                                            ->default(ProjectSpecs::DEFAULT_FACADE_MATERIAL)
                                            ->required(fn (?Project $record): bool => self::isKitchen($record))
                                            ->native(false)
                                            ->visible(fn (?Project $record): bool => self::isKitchen($record))
                                            ->columnSpanFull(),
                                        Select::make('kitchen_coating_material')
                                            ->label('Материал покрытия')
                                            ->options(array_replace(
                                                array_combine(ProjectSpecs::COATING_MATERIALS, ProjectSpecs::COATING_MATERIALS),
                                                ['Ламинат (меламин)' => 'Ламинат (меламин) - ЛДСП Egger'],
                                            ))
                                            ->placeholder('Не выбрано')
                                            ->native(false)
                                            ->visible(fn (?Project $record): bool => self::isKitchen($record))
                                            ->columnSpanFull(),
                                        Select::make('kitchen_hardware')
                                            ->label('Фурнитура')
                                            ->options(array_combine(ProjectSpecs::HARDWARE, ProjectSpecs::HARDWARE))
                                            ->placeholder('Не выбрано')
                                            ->native(false)
                                            ->visible(fn (?Project $record): bool => self::isKitchen($record))
                                            ->columnSpanFull(),
                                        KeyValue::make('specs')->label('Характеристики')
                                            ->visible(fn (?Project $record): bool => ! self::isKitchen($record))
                                            ->dehydrated(fn (?Project $record): bool => ! self::isKitchen($record))
                                            ->columnSpanFull(),
                                    ])
                                    ->columns(['default' => 1, 'md' => 2])
                                    ->extraAttributes(['class' => 'rounded-xl bg-gray-50 p-4 ring-1 ring-gray-950/5 dark:bg-white/5 dark:ring-white/10'])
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
                                CuratorPicker::make('preview_video_id')
                                    ->view('filament.projects.preview-video-picker')
                                    ->label('Preview video')
                                    ->disk('public')
                                    ->directory('project-previews')
                                    ->visibility('public')
                                    ->acceptedFileTypes(['video/mp4'])
                                    ->maxSize(10240)
                                    ->rule(static fn (): Closure => static function (string $attribute, mixed $value, Closure $fail): void {
                                        $ids = MediaScope::extractIds($value);
                                        if ($ids !== [] && ! Media::query()
                                            ->whereKey($ids[0])->where('visibility', 'public')->where('ext', 'mp4')->exists()) {
                                            $fail('Выберите публичный файл MP4.');
                                        }
                                    })
                                    ->helperText('Короткий MP4 до 10 МБ при загрузке. Первый кадр должен совпадать с обложкой. При очистке поля и сохранении файл удалится, если он больше не используется как превью.'),
                                Section::make('Фотографии')
                                    ->collapsible()
                                    ->collapsed()
                                    ->schema([
                                        Repeater::make('images')->hiddenLabel()->schema([
                                            CuratorPicker::make('src')->label('Фото')->directory('projects')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240)->required(),
                                            TextInput::make('alt')->label('Описание фото')->required(),
                                            TextInput::make('caption')->label('Подпись'),
                                        ]),
                                    ]),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
