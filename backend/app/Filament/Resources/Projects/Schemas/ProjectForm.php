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
use Filament\Schemas\Schema;
use App\Enums\PageTemplate;
use App\Models\Page;
use App\Support\ImageUpload;

class ProjectForm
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
                Textarea::make('story')->label('История проекта')
                    ->columnSpanFull(),
                Select::make('category_paths')
                    ->label('Категории')
                    ->multiple()
                    ->searchable()
                    ->native(false)
                    ->options(function (): array {
                        $categories = Page::query()
                            ->where('template', PageTemplate::Category->value)
                            ->orderBy('sort_order')
                            ->get();
                        $options = [];
                        foreach ($categories->where('parent_path', '/') as $parent) {
                            $options[$parent->path] = $parent->crumb;
                            foreach ($categories->where('parent_path', $parent->path) as $child) {
                                $options[$child->path] = $parent->crumb.' → '.$child->crumb;
                            }
                        }
                        return $options;
                    })
                    ->helperText('Родительский раздел добавится автоматически.')
                    ->columnSpanFull(),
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
                TextInput::make('price_type')->label('Тип цены')
                    ->required()
                    ->default('historical'),
                DatePicker::make('price_date')->label('Дата цены'),
                Textarea::make('price_includes')->label('Что входит в цену')
                    ->columnSpanFull(),
                TextInput::make('seo_title')->label('SEO заголовок'),
                Textarea::make('seo_description')->label('SEO описание')
                    ->columnSpanFull(),
                Toggle::make('published')->label('Опубликовано')
                    ->required(),
                Toggle::make('show_on_home')
                    ->label('Показывать на главной')
                    ->helperText('Показываются в блоке проектов на главной, максимум 6.')
                    ->default(false),
                Toggle::make('indexable')->label('Разрешить индексацию')
                    ->required(),
                Toggle::make('is_demo')->label('Демонстрационные данные')
                    ->required(),
                TextInput::make('sort_order')->label('Порядок')
                    ->required()
                    ->numeric()
                    ->default(0),
            ]);
    }
}
