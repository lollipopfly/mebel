<?php

namespace App\Filament\Forms\Components\RichEditor\RichContentCustomBlocks;

use Filament\Actions\Action;
use Filament\Forms\Components\RichEditor\RichContentCustomBlock;
use Filament\Forms\Components\Select;

class LeadCtaBlock extends RichContentCustomBlock
{
    public static function getId(): string
    {
        return 'lead-cta';
    }

    public static function getLabel(): string
    {
        return 'Кнопка заявки';
    }

    public static function configureEditorAction(Action $action): Action
    {
        return $action
            ->modalHeading('Кнопка заявки')
            ->modalDescription('Выберите действие, которое откроет кнопка.')
            ->modalSubmitActionLabel('Вставить')
            ->schema([
                Select::make('action')
                    ->label('Действие кнопки')
                    ->options(static::options())
                    ->default('measurement')
                    ->required()
                    ->native(false),
            ]);
    }

    public static function getPreviewLabel(array $config): string
    {
        $action = (string) ($config['action'] ?? 'measurement');

        return 'Кнопка: '.static::label($action);
    }

    public static function toPreviewHtml(array $config): string
    {
        $action = (string) ($config['action'] ?? 'measurement');

        return '<span class="inline-flex items-center rounded-full border border-brand bg-brand px-6 py-3 text-sm font-medium text-white">'.e(static::label($action)).'</span>';
    }

    public static function options(): array
    {
        return [
            'measurement' => 'Записаться на замер',
            'calculation' => 'Рассчитать стоимость',
        ];
    }

    protected static function label(string $action): string
    {
        return static::options()[$action] ?? static::options()['measurement'];
    }
}
