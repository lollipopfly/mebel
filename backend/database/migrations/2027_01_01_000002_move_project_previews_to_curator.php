<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

return new class extends Migration {
    public function up(): void
    {
        if (DB::connection()->getDriverName() === 'sqlite') {
            DB::statement('ALTER TABLE projects ADD COLUMN preview_video_id INTEGER REFERENCES curator (id) ON DELETE SET NULL');
        } else {
            Schema::table('projects', function (Blueprint $table) {
                $table->foreignId('preview_video_id')->nullable()->constrained('curator')->nullOnDelete();
            });
        }

        Schema::table('projects', function (Blueprint $table) {
            $table->index('preview_video_id');
        });

        $disk = Storage::disk('public');
        DB::table('projects')->select('id', 'preview_video')->whereNotNull('preview_video')->chunkById(100, function ($projects) use ($disk) {
            foreach ($projects as $project) {
                $path = $project->preview_video;
                if (! preg_match('#\Aproject-previews/[A-Za-z0-9]+\.mp4\z#', $path)) {
                    throw new RuntimeException("Invalid legacy preview video path for project {$project->id}.");
                }

                $mediaId = DB::table('curator')->where('disk', 'public')->where('path', $path)->value('id');
                $mediaId ??= DB::table('curator')->insertGetId([
                    'disk' => 'public',
                    'directory' => 'project-previews',
                    'visibility' => 'public',
                    'name' => pathinfo($path, PATHINFO_FILENAME),
                    'path' => $path,
                    'size' => $disk->exists($path) ? $disk->size($path) : null,
                    'type' => 'video/mp4',
                    'ext' => 'mp4',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('projects')->where('id', $project->id)->update(['preview_video_id' => $mediaId]);
            }
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn('preview_video');
        });
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->string('preview_video')->nullable();
        });

        DB::statement('UPDATE projects SET preview_video = (SELECT path FROM curator WHERE curator.id = projects.preview_video_id)');

        Schema::table('projects', function (Blueprint $table) {
            $table->dropIndex(['preview_video_id']);
            if (DB::connection()->getDriverName() !== 'sqlite') {
                $table->dropForeign(['preview_video_id']);
            }
            $table->dropColumn('preview_video_id');
        });
    }
};
