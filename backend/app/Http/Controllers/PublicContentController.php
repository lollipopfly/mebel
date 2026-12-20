<?php

namespace App\Http\Controllers;

use App\Models\{Page, Project, Article, Review, Faq, Setting, Redirect};
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Spatie\Honeypot\Honeypot;

class PublicContentController extends Controller
{
    private ?array $categories = null;

    private function categories(): array
    {
        if ($this->categories === null) {
            $this->categories = Page::query()
                ->where('template', 'category')
                ->where('published', true)
                ->when(app()->isProduction(), fn ($q) => $q->where('is_demo', false))
                ->orderBy('sort_order')
                ->get()
                ->keyBy('path')
                ->all();
        }

        return $this->categories;
    }

    private function directionLabel(Project $project): ?string
    {
        $categories = $this->categories();

        foreach ($project->category_paths ?? [] as $path) {
            $page = $categories[$path] ?? null;
            $rootPath = $page && $page->parent_path && $page->parent_path !== '/'
                ? $page->parent_path
                : $path;
            $root = $categories[$rootPath] ?? null;

            if ($root) return $root->crumb;
        }

        return null;
    }

    private function mediaUrl(mixed $value): ?string
    {
        if ($value === null || $value === '') return null;

        if (is_int($value) || (is_string($value) && ctype_digit($value))) {
            $path = DB::table('curator')->where('id', (int) $value)->value('path');
            return $path ? url('/media/'.$path) : null;
        }

        if (! is_string($value)) return null;
        if (str_starts_with($value, '/') || str_starts_with($value, 'http')) return $value;
        return url('/media/'.$value);
    }

    private function richMedia(string $html): string
    {
        return preg_replace_callback('#<img\b[^>]*>#i', function (array $matches): string {
            $tag = $matches[0];
            if (! preg_match('/\bdata-id=(["\'])(\d+)\1/i', $tag, $idMatch)) return $tag;
            $path = DB::table('curator')->where('id', (int) $idMatch[2])->value('path');
            if (! $path) return $tag;
            $url = e(url('/media/'.$path));
            if (preg_match('/\bsrc=(["\']).*?\1/i', $tag)) {
                return preg_replace('/\bsrc=(["\']).*?\1/i', 'src="'.$url.'"', $tag, 1);
            }
            return preg_replace('/^<img\b/i', '<img src="'.$url.'"', $tag, 1);
        }, $html) ?? $html;
    }

    private function projectData(Project $project): array
    {
        $data = $project->toArray();
        $data['images'] = array_map(function ($image) {
            $image['src'] = $this->mediaUrl($image['src'] ?? null);
            return $image;
        }, $data['images'] ?? []);
        $data['direction_label'] = $this->directionLabel($project);
        return $data;
    }

    private function mediaAlt(mixed $value): ?string
    {
        if (is_int($value) || (is_string($value) && ctype_digit($value))) {
            $alt = DB::table('curator')->where('id', (int) $value)->value('alt');
            return filled($alt) ? (string) $alt : null;
        }

        return null;
    }

    private function pageData(Page $page): array
    {
        $data = $page->toArray();
        unset($data['body']);
        $data['cover_alt'] = $this->mediaAlt($data['cover']);
        $data['cover'] = $this->mediaUrl($data['cover']);
        $blocks = $data['blocks'] ?? [];
        if (is_array($blocks) && is_string($blocks['body'] ?? null)) {
            $blocks['body'] = $this->richMedia($blocks['body']);
        }
        $data['blocks'] = (object) $blocks;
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
                ...$visible(Article::query())->get(['slug','updated_at'])->map(fn ($item) => ['path'=>'/blog/'.$item->slug.'/','lastmod'=>$item->updated_at?->toDateString()])->all(),
            ];
        });
    }

    public function site(): JsonResponse
    {
        abort_if(app()->isProduction() && Setting::query()->where('is_demo',true)->exists(), 503, 'Демонстрационные настройки не заменены');
        $response = $this->cached('site', function () {
            $categories = collect($this->categories());
            $byParent = $categories->groupBy('parent_path');
            $directions = $categories
                ->where('parent_path', '/')
                ->map(fn ($page) => [
                    'path' => $page->path,
                    'crumb' => $page->crumb,
                    'h1' => $page->h1,
                    'intro' => $page->intro,
                    'cover' => $this->mediaUrl($page->cover),
                    'cover_alt' => $this->mediaAlt($page->cover),
                    'children' => ($byParent[$page->path] ?? collect())
                        ->map(fn ($child) => ['path' => $child->path, 'crumb' => $child->crumb])
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all();

            return [
                'settings'=>Setting::query()->pluck('value','key'),
                'reviews'=>Review::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get(['id','author','city','avatar','rating','subject','body','project_id','is_demo'])->map(fn ($review) => $this->reviewData($review)),
                'faqs'=>Faq::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get(['page_path','question','answer']),
                'directions'=>$directions,
            ];
        });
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

    public function articles(): JsonResponse
    {
        return $this->cached('articles', fn () => Article::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderByDesc('published_at')->limit(24)->get()->map(function ($article) { $data=$article->toArray(); $data['cover_alt']=$this->mediaAlt($data['cover']); $data['cover']=$this->mediaUrl($data['cover']); $data['body']=$this->richMedia((string)($data['body']??'')); return $data; }));
    }

    public function article(string $slug): JsonResponse
    {
        $article = Article::query()->where('slug',$slug)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
        $data=$article->toArray(); $data['cover_alt']=$this->mediaAlt($data['cover']); $data['cover']=$this->mediaUrl($data['cover']); $data['body']=$this->richMedia((string)($data['body']??''));
        return response()->json($data)->header('Cache-Control','public, max-age=30');
    }
}
