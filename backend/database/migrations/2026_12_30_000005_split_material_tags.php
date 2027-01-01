<?php

use App\Models\ProjectTag;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration {
    public function up(): void
    {
        $splits = [
            'mdf-enamel' => [
                ['mdf', 'МДФ'],
                ['enamel', 'Эмаль'],
            ],
            'plastic-hpl' => [
                ['plastic', 'Пластик'],
                ['hpl', 'HPL'],
            ],
        ];

        foreach ($splits as $oldSlug => $newTags) {
            $old = ProjectTag::where('slug', $oldSlug)->first();

            if (! $old) {
                continue;
            }

            $projectIds = $old->projects()->pluck('projects.id');

            foreach ($newTags as $index => [$slug, $name]) {
                $tag = ProjectTag::firstOrCreate(
                    ['slug' => $slug],
                    [
                        'name' => $name,
                        'direction' => $old->direction,
                        'sort_order' => $old->sort_order + $index,
                        'published' => $old->published,
                    ],
                );

                $tag->projects()->syncWithoutDetaching($projectIds);
            }

            $old->projects()->detach();
            $old->delete();
        }
    }

    public function down(): void
    {
    }
};
