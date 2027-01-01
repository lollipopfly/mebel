<span x-data><span x-text="Array.from($wire.$get(@js($statePath)) ?? '').length">{{ $initialCount }}</span>/{{ $target }}</span>
@if ($hint !== null)
    <br>{{ $hint }}
@endif
