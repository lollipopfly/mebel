<?php

namespace App\Filament\Resources\Leads\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Placeholder;
use App\Models\Lead;
use Illuminate\Support\HtmlString;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;

class LeadForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(['default' => 1, 'xl' => 4])
                    ->schema([
                        Grid::make(1)
                            ->schema([
                                TextInput::make('request_id')->label('Идентификатор заявки')
                                    ->required(),
                                TextInput::make('name')->label('Имя'),
                                TextInput::make('email')->label('Email')
                                    ->email(),
                                TextInput::make('contact')->label('Контакт')
                                    ->required(),
                                TextInput::make('contact_method')->label('Способ связи')
                                    ->required()
                                    ->default('phone'),
                                TextInput::make('kind')->label('Тип мебели'),
                                TextInput::make('form_intent')->label('Контекст формы'),
                                Placeholder::make('cta_placement')->label('Источник CTA')
                                    ->content(fn (?Lead $record): string => $record?->ctaPlacementLabel() ?? 'Не указан'),
                                Textarea::make('message')->label('Сообщение')
                                    ->columnSpanFull(),
                                TextInput::make('source_path')->label('Страница источника'),
                                Select::make('project_id')->label('Проект')
                                    ->relationship('project', 'title')
                                    ->searchable()
                                    ->preload(),
                                Placeholder::make('attachments')->label('Вложения')
                                    ->content(function (?Lead $record): HtmlString {
                                        if (!$record || empty($record->attachments)) return new HtmlString('Нет файлов');
                                        $links = [];
                                        foreach ($record->attachments as $index => $path) {
                                            $links[] = '<a class="underline" href="'.e(route('admin.leads.file', [$record, $index])).'">Файл '.($index + 1).'</a>';
                                        }
                                        return new HtmlString(implode(' · ', $links));
                                    })
                                    ->columnSpanFull(),
                                TextInput::make('status')->label('Статус обработки')
                                    ->required()
                                    ->default('new'),
                                TextInput::make('notification_status')->label('Статус уведомления')
                                    ->required()
                                    ->default('not_configured'),
                                TextInput::make('telegram_status')->label('Статус Telegram')
                                    ->required()
                                    ->default('not_configured'),
                                TextInput::make('consent_version')->label('Версия согласия')
                                    ->required(),
                            ])
                            ->columnSpan(['default' => 'full', 'xl' => 3]),
                        Grid::make(1)
                            ->schema([
                                Toggle::make('consent')->label('Согласие')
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
