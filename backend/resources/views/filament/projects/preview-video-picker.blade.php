<x-dynamic-component :component="$getFieldWrapperView()" :field="$field">
    <div class="curator-media-picker w-full">
        @forelse ($getState() ?? [] as $uuid => $item)
            <div class="relative w-full" wire:key="{{ $this->getId() }}.{{ $uuid }}.project-preview-video">
                <div class="flex w-full justify-center overflow-hidden rounded-lg border border-gray-300 shadow-sm dark:border-gray-700 dark:text-white">
                    <x-curator::display :item="$item" :lazy="true" icon-classes="size-24" />
                </div>

                <div class="absolute top-0 right-0 flex h-10 w-10 items-center justify-center rounded-bl-lg shadow-md">
                    <x-filament-actions::group
                        :actions="[
                            $getAction('view')(['url' => $item['url']]),
                            $getAction('edit')(['id' => $item['id']]),
                            $getAction('download')(['uuid' => $uuid]),
                            $getAction('remove')(['uuid' => $uuid])->label('Убрать видео'),
                        ]"
                        color="gray"
                        size="xs"
                        dropdown-placement="bottom-end"
                    />
                </div>
            </div>
        @empty
            {{ $getAction('launchPanel') }}
        @endforelse
    </div>
</x-dynamic-component>
