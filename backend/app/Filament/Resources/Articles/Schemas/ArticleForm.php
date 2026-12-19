<?php

namespace App\Filament\Resources\Articles\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\TagsInput;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Awcodes\Curator\Components\Forms\RichEditor\AttachCuratorMediaPlugin;
use Filament\Schemas\Schema;
use App\Support\ImageUpload;

class ArticleForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('slug')->label('Адрес (slug)')
                    ->required(),
                TextInput::make('title')->label('Заголовок')
                    ->required(),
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
                TextInput::make('seo_title')->label('SEO заголовок'),
                Textarea::make('seo_description')->label('SEO описание')
                    ->columnSpanFull(),
                TagsInput::make('related_paths')->label('Связанные разделы')
                    ->columnSpanFull(),
                Toggle::make('published')->label('Опубликовано')
                    ->required(),
                Toggle::make('indexable')->label('Разрешить индексацию')
                    ->required(),
                Toggle::make('is_demo')->label('Демонстрационные данные')
                    ->required(),
                DateTimePicker::make('published_at')->label('Дата публикации'),
            ]);
    }
}
