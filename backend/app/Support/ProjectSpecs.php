<?php

namespace App\Support;

class ProjectSpecs
{
    public const SIZES = [
        '2000 × 1600 мм',
        '2400 × 1800 мм',
        '3000 × 2000 мм',
    ];

    public const FACADE_MATERIALS = [
        'МДФ',
        'ЛДСП',
    ];

    public const COATING_MATERIALS = [
        'Ламинат (меламин)',
        'ПВХ-плёнка',
        'Пластик (HPL)',
        'Эмаль',
        'Шпон',
    ];

    public const HARDWARE = [
        'Boyard',
        'Blum',
        'Hettich',
    ];

    public const DEFAULT_FACADE_MATERIAL = 'МДФ';

    public static function normalizeKitchen(array $specs): array
    {
        $result = [];

        $size = self::kitchenValue($specs, 'size', 'Размер');
        $size = self::matchOption($size, self::SIZES);
        if ($size !== null) {
            $result['size'] = ['label' => 'Размер', 'value' => $size];
        }

        $material = self::matchOption(self::kitchenValue($specs, 'facade_material', 'Материал фасада'), self::FACADE_MATERIALS);
        $result['facade_material'] = [
            'label' => 'Материал фасада',
            'value' => $material ?? self::DEFAULT_FACADE_MATERIAL,
        ];

        $coating = self::matchOption(self::kitchenValue($specs, 'coating_material', 'Материал покрытия'), self::COATING_MATERIALS);
        if ($coating !== null) {
            $result['coating_material'] = ['label' => 'Материал покрытия', 'value' => $coating];
        }

        $hardware = self::matchOption(self::kitchenValue($specs, 'hardware', 'Фурнитура'), self::HARDWARE);
        if ($hardware !== null) {
            $result['hardware'] = ['label' => 'Фурнитура', 'value' => $hardware];
        }

        return $result;
    }

    public static function kitchenValue(array $specs, string $key, string $legacyKey): mixed
    {
        if (array_key_exists($key, $specs)) {
            $entry = $specs[$key];

            return is_array($entry) && array_key_exists('value', $entry) ? $entry['value'] : $entry;
        }

        return $specs[$legacyKey] ?? null;
    }

    private static function matchOption(mixed $value, array $options): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        foreach ($options as $option) {
            if (mb_strtolower($option) === mb_strtolower($value)) {
                return $option;
            }
        }

        return null;
    }
}
