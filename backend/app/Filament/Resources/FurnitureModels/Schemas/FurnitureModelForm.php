<?php

namespace App\Filament\Resources\FurnitureModels\Schemas;

use Filament\Forms\Components\{TextInput, Textarea, TagsInput, KeyValue, Repeater, Toggle};
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Filament\Schemas\Schema;
use App\Support\ImageUpload;

class FurnitureModelForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('slug')->label('Адрес (slug)')->required(),
                TextInput::make('title')->label('Название')->required(),
                TextInput::make('kind')->label('Тип мебели')->required(),
                Textarea::make('summary')->label('Описание')->required()->columnSpanFull(),
                TagsInput::make('category_paths')->label('Разделы')->columnSpanFull(),
                KeyValue::make('specs')->label('Размеры, материалы и параметры')->columnSpanFull(),
                Repeater::make('images')->label('Фотографии')->schema([
                    CuratorPicker::make('src')->label('Фото')->directory('models')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240)->required(),
                    TextInput::make('alt')->label('Описание фото')->required(),
                    TextInput::make('caption')->label('Подпись'),
                ])->columnSpanFull(),
                TextInput::make('price')->label('Цена, ₽')->numeric(),
                TextInput::make('price_type')->label('Тип цены')->default('request')->required(),
                Textarea::make('price_includes')->label('Состав цены')->columnSpanFull(),
                TextInput::make('seo_title')->label('SEO заголовок'),
                Textarea::make('seo_description')->label('SEO описание')->columnSpanFull(),
                Toggle::make('published')->label('Опубликовано'),
                Toggle::make('indexable')->label('Разрешить индексацию'),
                Toggle::make('is_demo')->label('Демонстрационные данные')->default(true),
                TextInput::make('sort_order')->label('Порядок')->numeric()->default(0),
            ]);
    }
}
