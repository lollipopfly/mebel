<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Redirect extends Model {
    protected $guarded = [];

    public static function record(string $old, string $new): void
    {
        if ($old === $new || !preg_match('~^/[a-z0-9/-]+/$~', $old) || !preg_match('~^/[a-z0-9/-]+/$~', $new)) return;
        // A returning slug becomes canonical again; previous aliases point to it directly.
        static::query()->where('source_path', $new)->delete();
        static::query()->where('target_path', $old)->update(['target_path' => $new]);
        static::query()->updateOrCreate(['source_path' => $old], ['target_path' => $new]);
    }
}
