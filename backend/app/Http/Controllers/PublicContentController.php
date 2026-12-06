<?php

namespace App\Http\Controllers;

use App\Models\{Page, Project, Article, Review, Faq, Setting, Redirect, FurnitureModel};
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Spatie\Honeypot\Honeypot;

class PublicContentController extends Controller
{
    private function mediaUrl(?string $path): ?string
    {
        if (!$path || str_starts_with($path, '/') || str_starts_with($path, 'http')) return $path;
        return url('/media/'.$path);
    }

    private function projectData(Project $project): array
    {
        $data = $project->toArray();
        $data['images'] = array_map(function ($image) {
            $image['src'] = $this->mediaUrl($image['src'] ?? null);
            return $image;
        }, $data['images'] ?? []);
        return $data;
    }

    private function pageData(Page $page): array
    {
        $data = $page->toArray();
        unset($data['body']);
        $data['cover'] = $this->mediaUrl($data['cover']);
        $data['blocks'] = (object) ($data['blocks'] ?? []);
        return $data;
    }

    private function reviewData(Review $review): array
    {
        $data = $review->toArray();
        $data['avatar'] = $this->mediaUrl($data['avatar']);
        return $data;
    }

    private function cached(string $key, callable $callback): JsonResponse
    {
        $version = Cache::get('public:version', '0');
        return response()->json(Cache::remember('public:v1:'.$version.':'.$key, 60, $callback))->header('Cache-Control', 'public, max-age=30');
    }

    public function redirect(Request $request): JsonResponse
    {
        $path = $request->validate(['path' => 'required|string|max:255'])['path'];
        $redirect = Redirect::query()->where('source_path', $path)->firstOrFail();
        return response()->json(['target_path' => $redirect->target_path])->header('Cache-Control', 'public, max-age=30');
    }

    public function sitemap(): JsonResponse
    {
        return $this->cached('sitemap', function () {
            $visible = fn ($query) => $query->where('published', true)->where('indexable', true)->when(app()->isProduction(), fn ($q) => $q->where('is_demo', false));
            return [
                ...$visible(Page::query())->get(['path','updated_at'])->map(fn ($item) => ['path'=>$item->path,'lastmod'=>$item->updated_at?->toDateString()])->all(),
                ...$visible(Project::query())->get(['slug','updated_at'])->map(fn ($item) => ['path'=>'/raboty/'.$item->slug.'/','lastmod'=>$item->updated_at?->toDateString()])->all(),
                ...$visible(FurnitureModel::query())->get(['slug','updated_at'])->map(fn ($item) => ['path'=>'/modeli/'.$item->slug.'/','lastmod'=>$item->updated_at?->toDateString()])->all(),
                ...$visible(Article::query())->get(['slug','updated_at'])->map(fn ($item) => ['path'=>'/blog/'.$item->slug.'/','lastmod'=>$item->updated_at?->toDateString()])->all(),
            ];
        });
    }

    public function site(): JsonResponse
    {
        abort_if(app()->isProduction() && Setting::query()->where('is_demo',true)->exists(), 503, 'Демонстрационные настройки не заменены');
        $response = $this->cached('site', fn () => [
            'settings'=>Setting::query()->pluck('value','key'),
            'reviews'=>Review::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get(['id','author','city','avatar','rating','subject','body','project_id','is_demo'])->map(fn ($review) => $this->reviewData($review)),
            'faqs'=>Faq::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get(['page_path','question','answer']),
        ]);
        $data = $response->getData(true);
        $data['honeypot'] = app(Honeypot::class)->toArray();

        return response()->json($data)->header('Cache-Control', 'public, max-age=30');
    }

    public function pages(): JsonResponse
    {
        return $this->cached('pages', fn () => Page::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get()->map(fn ($page) => $this->pageData($page)));
    }

    public function page(Request $request): JsonResponse
    {
        $path = $request->validate(['path'=>'required|string|max:255'])['path'];
        $page = Page::query()->where('path',$path)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
        $data=$this->pageData($page);
        return response()->json($data)->header('Cache-Control','public, max-age=30');
    }

    public function projects(Request $request): JsonResponse
    {
        $data = $request->validate([
            'path' => 'nullable|string|max:255',
            'home' => 'nullable|boolean',
        ]);
        $path = $data['path'] ?? null;
        $home = (bool) ($data['home'] ?? false);
        $limit = $home ? 6 : 24;
        $key = 'projects:'.($path ?: 'all').':'.($home ? 'home' : 'all');
        return $this->cached($key, function () use ($path, $home, $limit) {
            $query = Project::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order');
            if ($path) $query->whereJsonContains('category_paths',$path);
            if ($home) $query->where('show_on_home', true);
            return $query->limit($limit)->get()->map(fn ($project) => $this->projectData($project));
        });
    }

    public function projectsPage(Request $request): JsonResponse
    {
        $data = $request->validate(['path' => 'nullable|string|max:255', 'page' => 'nullable|integer|min:1|max:10000']);
        $path = $data['path'] ?? null;
        $page = (int) ($data['page'] ?? 1);
        return $this->cached('projects-page:'.($path ?: 'all').':'.$page, function () use ($path, $page) {
            $query = Project::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->orderBy('id');
            if ($path) $query->whereJsonContains('category_paths', $path);
            $result = $query->paginate(12, ['*'], 'page', $page);
            abort_if($page > $result->lastPage(), 404);
            return ['data' => $result->getCollection()->map(fn ($project) => $this->projectData($project)), 'current_page' => $page, 'last_page' => $result->lastPage(), 'total' => $result->total()];
        });
    }

    public function project(string $slug): JsonResponse
    {
        $project = Project::query()->where('slug',$slug)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
        return response()->json($this->projectData($project))->header('Cache-Control','public, max-age=30');
    }

    public function models(Request $request): JsonResponse
    {
        $path = $request->query('path');
        return $this->cached('models:'.($path ?: 'all'), function () use ($path) {
            $query = FurnitureModel::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order');
            if ($path) $query->whereJsonContains('category_paths',$path);
            return $query->limit(24)->get()->map(fn ($model) => $this->modelData($model));
        });
    }

    public function model(string $slug): JsonResponse
    {
        $model = FurnitureModel::query()->where('slug',$slug)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
        return response()->json($this->modelData($model))->header('Cache-Control','public, max-age=30');
    }

    private function modelData(FurnitureModel $model): array
    {
        $data = $model->toArray();
        $data['images'] = array_map(function ($image) {
            $image['src'] = $this->mediaUrl($image['src'] ?? null);
            return $image;
        }, $data['images'] ?? []);
        return $data;
    }

    public function articles(): JsonResponse
    {
        return $this->cached('articles', fn () => Article::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderByDesc('published_at')->limit(24)->get()->map(function ($article) { $data=$article->toArray(); $data['cover']=$this->mediaUrl($data['cover']); return $data; }));
    }

    public function article(string $slug): JsonResponse
    {
        $article = Article::query()->where('slug',$slug)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
        $data=$article->toArray(); $data['cover']=$this->mediaUrl($data['cover']);
        return response()->json($data)->header('Cache-Control','public, max-age=30');
    }
}
