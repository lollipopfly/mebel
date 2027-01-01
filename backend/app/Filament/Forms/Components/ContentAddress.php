<?php

namespace App\Filament\Forms\Components;

use App\Models\Category;
use App\Models\Page;
use App\Models\Redirect;
use Closure;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Js;
use Illuminate\Support\Str;

final class ContentAddress
{
    private const MANUAL_FIELD = 'content_address_edited';

    private const MAX_LENGTH = 255;

    private string $field;

    public function __construct(
        private string $model,
        private string $source,
        private string $fallback,
        private string|Closure|null $prefix = null,
        private bool $fullPath = false,
    ) {
        $this->field = $fullPath ? 'path' : 'slug';
    }

    public function source(string $label): TextInput
    {
        return TextInput::make($this->source)
            ->label($label)
            ->required()
            ->live(onBlur: true)
            ->afterStateUpdated($this->suggest(...));
    }

    public function input(string $label): TextInput
    {
        return TextInput::make($this->field)
            ->label($label)
            ->required()
            ->maxLength(self::MAX_LENGTH)
            ->extraAlpineAttributes(fn (TextInput $component): array => [
                'x-on:input' => '$wire.$set('.Js::from($component->resolveRelativeStatePath(self::MANUAL_FIELD)).', true, false)',
            ])
            ->rule(fn (?Model $record): Closure => function (string $attribute, mixed $value, Closure $fail) use ($record): void {
                $current = $record instanceof $this->model ? $record->{$this->field} : null;

                if ($value === $current) {
                    return;
                }

                $pattern = $this->fullPath
                    ? '~^/(?:[a-z0-9-]+/)*$~D'
                    : '~^[a-z0-9-]+$~D';

                if (! is_string($value) || ! preg_match($pattern, $value)) {
                    $fail($this->fullPath
                        ? 'Введите адрес со слешами в начале и конце, строчными латинскими буквами, цифрами или дефисами.'
                        : 'Используйте строчные латинские буквы, цифры и дефисы.');

                    return;
                }

                $prefix = is_string($this->prefix) ? $this->prefix : null;

                if ($this->isOccupied($value, $prefix, $current)) {
                    $fail('Это значение уже используется.');
                }
            });
    }

    public function manualState(): Hidden
    {
        return Hidden::make(self::MANUAL_FIELD)->default(false)->saved(false);
    }

    public function pathSlug(): Hidden
    {
        return Hidden::make('slug')
            ->saved(fn (Get $get, ?Model $record): bool => $get('path') !== $record?->path)
            ->dehydrateStateUsing(fn (Get $get): ?string => $get('path') === '/' ? null : trim((string) $get('path'), '/'));
    }

    public function suggest(Get $get, Set $set, ?Model $record): void
    {
        if (($record instanceof $this->model && $record->exists) || $get(self::MANUAL_FIELD)) {
            return;
        }

        $title = $get($this->source);

        if (blank($title)) {
            $set($this->field, null);

            return;
        }

        $base = Str::slug($title, '-', 'ru');
        $base = $base === '' ? $this->fallback : $base;
        $prefix = $this->prefix instanceof Closure ? ($this->prefix)($get) : $this->prefix;
        $parent = rtrim('/'.ltrim($prefix ?? '', '/'), '/').'/';

        if ($this->fullPath && in_array($parent, ['/raboty/', '/blog/'], true)) {
            $set($this->field, null);

            return;
        }

        $prefixLength = $this->fullPath ? strlen($parent) + 1 : 0;

        for ($number = 1; ; $number++) {
            $suffix = $number === 1 ? '' : '-'.$number;
            $segmentLength = self::MAX_LENGTH - $prefixLength - strlen($suffix);

            if ($segmentLength < 1) {
                $set($this->field, null);

                return;
            }

            $segment = rtrim(substr($base, 0, $segmentLength), '-').$suffix;
            $candidate = $this->fullPath ? $parent.$segment.'/' : $segment;

            if (! $this->isOccupied($candidate, $prefix)) {
                $set($this->field, $candidate);

                return;
            }
        }
    }

    private function isOccupied(string $value, ?string $prefix, ?string $current = null): bool
    {
        if ($this->model::query()->where($this->field, $value)->exists()) {
            return true;
        }

        if ($this->fullPath) {
            $otherModel = $this->model === Page::class ? Category::class : Page::class;

            if (preg_match('~^/(?:raboty|blog)/[^/]+/$~D', $value) || $otherModel::query()->where('path', $value)->exists()) {
                return true;
            }
        }

        $path = $this->fullPath ? $value : ($prefix === null ? null : $prefix.$value.'/');
        $currentPath = $current === null || $this->fullPath || $prefix === null ? $current : $prefix.$current.'/';

        return $path !== null && Redirect::query()
            ->where('source_path', $path)
            ->when($currentPath !== null, fn ($query) => $query->where('target_path', '!=', $currentPath))
            ->exists();
    }
}
