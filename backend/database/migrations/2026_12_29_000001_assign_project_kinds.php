<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $projects = DB::table('projects')
            ->whereNotIn('kind', ['kitchen', 'wardrobe'])
            ->pluck('id');

        foreach ($projects as $projectId) {
            $kind = DB::table('project_category')
                ->join('categories', 'categories.id', '=', 'project_category.category_id')
                ->leftJoin('categories as parents', 'parents.id', '=', 'categories.parent_id')
                ->where('project_category.project_id', $projectId)
                ->where(function ($query) {
                    $query->where('categories.crumb', 'Шкафы')
                        ->orWhere('parents.crumb', 'Шкафы');
                })
                ->exists() ? 'wardrobe' : 'kitchen';

            DB::table('projects')->where('id', $projectId)->update(['kind' => $kind]);
        }
    }

    public function down(): void
    {
    }
};
