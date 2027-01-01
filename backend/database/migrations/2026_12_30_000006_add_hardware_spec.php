<?php

use App\Support\ProjectSpecs;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $projects = DB::table('projects')->where('kind', 'kitchen')->get(['id', 'specs']);

        foreach ($projects as $project) {
            $specs = json_decode($project->specs ?? '[]', true);
            $specs = is_array($specs) ? $specs : [];

            DB::table('projects')->where('id', $project->id)->update([
                'specs' => json_encode(ProjectSpecs::normalizeKitchen($specs), JSON_UNESCAPED_UNICODE),
            ]);
        }
    }

    public function down(): void
    {
    }
};
