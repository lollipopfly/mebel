<?php

namespace App\Filament\Resources\Projects\Pages;

use App\Filament\Resources\Projects\ProjectResource;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use App\Support\ProjectSpecs;
use Filament\Resources\Pages\EditRecord;

class EditProject extends EditRecord
{
    protected static string $resource = ProjectResource::class;

    protected function mutateFormDataBeforeFill(array $data): array
    {
        if ($this->getRecord()->kind === 'kitchen') {
            $specs = $this->getRecord()->specs ?? [];
            $data['kitchen_size'] = ProjectSpecs::kitchenValue($specs, 'size', 'Размер');
            $data['kitchen_facade_material'] = ProjectSpecs::kitchenValue($specs, 'facade_material', 'Материал фасада') ?? ProjectSpecs::DEFAULT_FACADE_MATERIAL;
            $data['kitchen_coating_material'] = ProjectSpecs::kitchenValue($specs, 'coating_material', 'Материал покрытия');
            $data['kitchen_hardware'] = ProjectSpecs::kitchenValue($specs, 'hardware', 'Фурнитура');
        }

        return $data;
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        if (($data['kind'] ?? $this->getRecord()->kind) === 'kitchen') {
            $data['specs'] = ProjectSpecs::normalizeKitchen([
                'Размер' => $data['kitchen_size'] ?? null,
                'Материал фасада' => $data['kitchen_facade_material'] ?? null,
                'Материал покрытия' => $data['kitchen_coating_material'] ?? null,
                'Фурнитура' => $data['kitchen_hardware'] ?? null,
            ]);
        }

        unset($data['kitchen_size'], $data['kitchen_facade_material'], $data['kitchen_coating_material'], $data['kitchen_hardware']);

        return $data;
    }

    protected function getFormActions(): array
    {
        return [];
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('save')
                ->label('Сохранить')
                ->action(fn () => $this->save()),
            DeleteAction::make(),
        ];
    }
}
