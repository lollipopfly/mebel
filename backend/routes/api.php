<?php

use App\Http\Controllers\PublicContentController;
use App\Http\Controllers\LeadController;
use Illuminate\Support\Facades\Route;
use Spatie\Honeypot\ProtectAgainstSpam;

Route::prefix('v1')->group(function () {
    Route::get('/site', [PublicContentController::class, 'site']);
    Route::get('/pages', [PublicContentController::class, 'pages']);
    Route::get('/page', [PublicContentController::class, 'page']);
    Route::get('/categories', [PublicContentController::class, 'categories']);
    Route::get('/redirect', [PublicContentController::class, 'redirect']);
    Route::get('/sitemap', [PublicContentController::class, 'sitemap']);
    Route::get('/projects', [PublicContentController::class, 'projects']);
    Route::get('/catalog-filters', [PublicContentController::class, 'catalogFilters']);
    Route::get('/projects-page', [PublicContentController::class, 'projectsPage']);
    Route::get('/projects/{slug}', [PublicContentController::class, 'project']);
    Route::get('/articles', [PublicContentController::class, 'articles']);
    Route::get('/articles/{slug}', [PublicContentController::class, 'article']);
    Route::post('/leads', [LeadController::class, 'store'])
        ->middleware([ProtectAgainstSpam::class, 'throttle:10,1']);
});
