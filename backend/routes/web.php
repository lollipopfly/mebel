<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MediaController;
use App\Models\Lead;
use Illuminate\Support\Facades\Storage;

Route::get('/media/{path}', [MediaController::class, 'show'])->where('path', '.*');

Route::get('/admin/leads/{lead}/files/{index}', function (Lead $lead, int $index) {
    abort_unless(auth()->user()?->is_admin, 403);
    $path = $lead->attachments[$index] ?? null;
    abort_unless($path && str_starts_with($path, 'leads/'.$lead->request_id.'/') && Storage::disk('local')->exists($path), 404);
    return Storage::disk('local')->download($path);
})->middleware('auth')->name('admin.leads.file');

Route::get('/', function () {
    return redirect()->away(config('services.frontend.url'));
});
