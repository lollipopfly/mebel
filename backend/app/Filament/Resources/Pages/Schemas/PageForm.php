<?php

namespace App\Filament\Resources\Pages\Schemas;

use App\Enums\PageTemplate;
use App\Filament\Forms\Components\ContentAddress;
use App\Filament\Forms\Components\RichEditor\RichContentCustomBlocks\LeadCtaBlock;
use App\Filament\Forms\Components\SeoCharacterCount;
use App\Models\Page;
use App\Support\ImageUpload;
use Awcodes\Curator\Components\Forms\CuratorPicker;
use Awcodes\Curator\Components\Forms\RichEditor\AttachCuratorMediaPlugin;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\RichEditor\RichEditorTool;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;

class PageForm
{
    public static function configure(Schema $schema): Schema
    {
        $address = new ContentAddress(Page::class, 'h1', 'page', fullPath: true);
        $hasBody = fn (Get $get): bool => in_array($get('template'), [
            PageTemplate::Info->value,
            PageTemplate::About->value,
            PageTemplate::Plain->value,
        ], true);
        $isWorks = fn (Get $get): bool => $get('template') === PageTemplate::Works->value;
        $hasFaq = fn (Get $get): bool => in_array($get('template'), [
            PageTemplate::Info->value,
            PageTemplate::About->value,
            PageTemplate::Home->value,
        ], true);

        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                $address->source('H1 - заголовок на странице'),
                                $address->input('Адрес страницы')->live(onBlur: true),
                                $address->manualState(),
                                $address->pathSlug(),
                                Select::make('parent_path')
                                    ->label('Родительский раздел')
                                    ->options(['/' => 'Верхний уровень (корень)'])
                                    ->native(false)
                                    ->visible(fn (Get $get): bool => ! $isWorks($get))
                                    ->required(fn (Get $get): bool => trim((string) $get('path')) !== '/' && ! $isWorks($get))
                                    ->default('/'),
                                Select::make('template')->label('Шаблон страницы')
                                    ->helperText('Определяет, как отрисуется страница: главная, о нас, контакты, список работ или текстовая страница.')
                                    ->options(PageTemplate::options())
                                    ->native(false)
                                    ->live()
                                    ->required()
                                    ->default(PageTemplate::Info->value)
                                    ->visible(fn (Get $get): bool => trim((string) $get('path')) !== '/'),
                                TextInput::make('title')->label('SEO Title')
                                    ->helperText(SeoCharacterCount::title('Заголовок вкладки браузера и страницы в поиске. Не путайте с H1 на самой странице.'))
                                    ->required(),
                                Textarea::make('description')->label('SEO Description')
                                    ->helperText(SeoCharacterCount::description('Описание для поисковых систем. Поисковик может использовать его в сниппете.'))
                                    ->required()
                                    ->columnSpanFull(),
                                CuratorPicker::make('cover')->label('Обложка страницы и превью ссылки')
                                    ->helperText('На главной влияет только на превью ссылки; на внутренних страницах может показываться и в содержимом.')
                                    ->directory('pages')->acceptedFileTypes(ImageUpload::ALLOWED_TYPES)->maxSize(10240)
                                    ->visible(fn (Get $get): bool => $get('template') !== PageTemplate::Plain->value),
                                TextInput::make('crumb')->label('Название страницы в хлебных крошках')
                                    ->helperText('Короткий пункт меню: например, «Замер» или «Угловые кухни».')
                                    ->required(),
                                Textarea::make('intro')->label('Вступление')
                                    ->columnSpanFull()
                                    ->visible(fn (Get $get): bool => $get('template') !== PageTemplate::Plain->value),
                                RichEditor::make('body')->label('Текст страницы')
                                    ->customBlocks(fn (Get $get): array => $get('template') === PageTemplate::Info->value ? [LeadCtaBlock::class] : [])
                                    ->tools([
                                        RichEditorTool::make('lineBreak')
                                            ->label('Пустая строка')
                                            ->jsHandler('$getEditor()?.chain().focus().setHardBreak().run()')
                                            ->icon(Heroicon::ArrowTurnDownLeft),
                                    ])
                                    ->plugins([AttachCuratorMediaPlugin::make()->storeMediaIds()])
                                    ->enableToolbarButtons(['lineBreak', 'attachCuratorMedia'])
                                    ->visible($hasBody)
                                    ->columnSpanFull(),
                                Select::make('cta_action')
                                    ->label('Кнопка в шапке страницы')
                                    ->helperText('Показывается под вступительным текстом справа и открывает форму заявки.')
                                    ->options([
                                        'none' => 'Без кнопки',
                                        'measurement' => 'Записаться на замер',
                                    ])
                                    ->native(false)
                                    ->default('none')
                                    ->visible(fn (Get $get): bool => $get('template') === PageTemplate::Info->value),
                                Textarea::make('faq_intro')
                                    ->label('Текст под заголовком FAQ')
                                    ->helperText('Показывается над вопросами. Оставьте пустым для общего текста.')
                                    ->rows(2)
                                    ->visible($hasFaq)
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
                                    ->visible($hasFaq)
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
                                    ->required(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 1]),
                    ])
                    ->columnSpanFull(),
            ]);
    }
}
