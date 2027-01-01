<?php

namespace App\Filament\Forms\Components;

use Closure;
use Filament\Forms\Components\Field;
use Illuminate\View\View;

final class SeoCharacterCount
{
    public static function title(?string $hint = null): Closure
    {
        return self::make(60, $hint);
    }

    public static function description(?string $hint = null): Closure
    {
        return self::make(160, $hint);
    }

    private static function make(int $target, ?string $hint): Closure
    {
        return static fn (Field $component): View => view('filament.forms.seo-character-count', [
            'statePath' => $component->getStatePath(),
            'initialCount' => mb_strlen($component->getState() ?? '', 'UTF-8'),
            'target' => $target,
            'hint' => $hint,
        ]);
    }
}
