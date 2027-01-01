<?php

namespace App\Filament\Resources\Articles\Schemas;

use App\Filament\Forms\Components\ContentAddress;
use App\Filament\Forms\Components\SeoCharacterCount;
use App\Models\Article;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\TagsInput;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Awcodes\Curator\Components\Forms\RichEditor\AttachCuratorMediaPlugin;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use App\Support\ImageUpload;

class ArticleForm
{
    public static function configure(Schema $schema): Schema
    {
        $address = new ContentAddress(Article::class, 'title', 'article', '/blog/');

        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                $address->source('Заголовок'),
                                $address->input('Адрес статьи')->prefix('/blog/')->suffix('/'),
                                $address->manualState(),
                                Textarea::make('summary')->label('Краткое описание')
                                    ->required()
                                    ->columnSpanFull(),
                                RichEditor::make('body')->label('Текст')
                                    ->required()
                                    ->columnSpanFull()
                                    ->plugins([AttachCuratorMediaPlugin::make()->storeMediaIds()])
                                    ->enableToolbarButtons(['attachCuratorMedia']),
                                CuratorPicker::make('cover')->label('Обложка')->directory('articles')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240),
                                TextInput::make('author')->label('Автор'),
                                TextInput::make('seo_title')->label('SEO заголовок')
                                    ->helperText(SeoCharacterCount::title()),
                                Textarea::make('seo_description')->label('SEO описание')
                                    ->helperText(SeoCharacterCount::description())
                                    ->columnSpanFull(),
                                TagsInput::make('related_paths')->label('Связанные разделы')
                                    ->columnSpanFull(),
                                DateTimePicker::make('published_at')->label('Дата публикации'),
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
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
