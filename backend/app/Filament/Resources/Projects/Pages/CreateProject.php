<?php

namespace App\Filament\Resources\Projects\Pages;

use App\Filament\Resources\Projects\ProjectResource;
use App\Support\ProjectSpecs;
use Filament\Resources\Pages\CreateRecord;

class CreateProject extends CreateRecord
{
    protected static string $resource = ProjectResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['kind'] = request()->query('kind') === 'wardrobe' ? 'wardrobe' : 'kitchen';

        if ($data['kind'] === 'kitchen') {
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
}
