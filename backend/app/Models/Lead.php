<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;
class Lead extends Model {
    protected $guarded = [];
    protected function casts(): array { return ['attachments'=>'array','consent'=>'boolean','is_demo'=>'boolean']; }
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
}
