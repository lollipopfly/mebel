<?php

namespace App\Http\Controllers;

use App\Models\{Page, Category, Project, ProjectTag, Article, Review, Setting, Redirect};
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Honeypot\Honeypot;

class PublicContentController extends Controller
{
    private ?array $categoryList = null;

    private function categoryMap(): array
    {
        if ($this->categoryList === null) {
            $this->categoryList = Category::query()
                ->with('parent')
                ->where('published', true)
                ->when(app()->isProduction(), fn ($q) => $q->where('is_demo', false))
                ->orderBy('sort_order')
                ->get()
                ->keyBy('path')
                ->all();
        }

        return $this->categoryList;
    }

    private function directionLabel(Project $project): ?string
    {
        $project->loadMissing('categories.parent');

        foreach ($project->categories as $category) {
            return $category->parent?->crumb ?: $category->crumb;
        }

        return null;
    }

    private function filterByCategory($query, ?string $path)
    {
        if (! $path) return $query;

        $category = $this->categoryMap()[$path] ?? null;
        if (! $category) return $query->whereRaw('0 = 1');

        return $query->whereHas('categories', function ($query) use ($category) {
            $query->where('categories.id', $category->id);
            if ($category->parent_id === null) {
                $query->orWhere('categories.parent_id', $category->id);
            }
        });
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
        $data = $project->attributesToArray();
        $video = $project->previewVideo;
        $data['preview_video'] = $video ? url('/media/'.$video->path) : null;
        $data['images'] = array_map(function ($image) {
            $image['src'] = $this->mediaUrl($image['src'] ?? null);
            return $image;
        }, $data['images'] ?? []);
        $data['direction_label'] = $this->directionLabel($project);
        $data['category_paths'] = $project->categories->pluck('path')->values()->all();
        if (is_array($data['specs'] ?? null) && array_is_list($data['specs'])) {
            $data['specs'] = (object) $data['specs'];
        }
        unset($data['preview_video_id']);
        $data['tags'] = $project->tags
            ->sortBy('sort_order')
            ->map(fn ($tag) => ['slug' => $tag->slug, 'name' => $tag->name])
            ->values()
            ->all();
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

    private function faqData(array $items): array
    {
        return array_map(function ($item): array {
            $item = (array) $item;
            $item['answer'] = Str::sanitizeHtml((string) ($item['answer'] ?? ''));
            return $item;
        }, $items);
    }

    private function pageData(Page $page): array
    {
        $data = $page->toArray();
        unset($data['body']);
        $data['cover_alt'] = $this->mediaAlt($data['cover']);
        $data['cover'] = $this->mediaUrl($data['cover']);
        $data['faq'] = $this->faqData((array) ($data['faq'] ?? []));
        $blocks = $data['blocks'] ?? [];
        if (is_array($blocks) && is_string($blocks['body'] ?? null)) {
            $blocks['body'] = $this->richMedia($blocks['body']);
        }
        if (is_array($blocks) && array_key_exists('faq', $blocks)) {
            $blocks['faq'] = $data['faq'];
        }
        $data['blocks'] = (object) $blocks;
        return $data;
    }

    private function categoryData(Category $category): array
    {
        $blocks = $category->blocks ?? [];
        if (is_string($blocks['body'] ?? null)) {
            $blocks['body'] = $this->richMedia($blocks['body']);
        }
        $blocks['faq'] = $this->faqData((array) ($blocks['faq'] ?? []));

        return [
            'id' => $category->id,
            'path' => $category->path,
            'slug' => $category->slug,
            'parent_path' => $category->parent?->path ?: '/',
            'template' => 'category',
            'title' => $category->title,
            'h1' => $category->h1,
            'crumb' => $category->crumb,
            'description' => $category->description,
            'intro' => $category->intro,
            'blocks' => (object) $blocks,
            'faq' => $blocks['faq'],
            'faq_intro' => $blocks['faq_intro'] ?? null,
            'cover' => $this->mediaUrl($category->cover),
            'cover_alt' => $this->mediaAlt($category->cover),
            'icon' => $category->icon,
            'published' => $category->published,
            'indexable' => $category->indexable,
            'updated_at' => $category->updated_at,
        ];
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
                ...$visible(Category::query())->get(['path','updated_at'])->map(fn ($item) => ['path'=>$item->path,'lastmod'=>$item->updated_at?->toDateString()])->all(),
                ...$visible(Project::query())->get(['slug','updated_at'])->map(fn ($item) => ['path'=>'/raboty/'.$item->slug.'/','lastmod'=>$item->updated_at?->toDateString()])->all(),
                ...$visible(Article::query())->get(['slug','updated_at'])->map(fn ($item) => ['path'=>'/blog/'.$item->slug.'/','lastmod'=>$item->updated_at?->toDateString()])->all(),
            ];
        });
    }

    public function site(): JsonResponse
    {
        abort_if(app()->isProduction() && Setting::query()->where('is_demo',true)->exists(), 503, 'Демонстрационные настройки не заменены');
        $response = $this->cached('site', function () {
            $categories = collect(array_values($this->categoryMap()));
            $byParent = $categories->groupBy('parent_id');
            $directions = $categories
                ->whereNull('parent_id')
                ->map(fn ($category) => [
                    'path' => $category->path,
                    'crumb' => $category->crumb,
                    'h1' => $category->h1,
                    'intro' => $category->intro,
                    'cover' => $this->mediaUrl($category->cover),
                    'cover_alt' => $this->mediaAlt($category->cover),
                    'children' => ($byParent[$category->id] ?? collect())
                        ->map(fn ($child) => ['path' => $child->path, 'crumb' => $child->crumb])
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all();

            return [
                'settings'=>Setting::query()->pluck('value','key'),
                'reviews'=>Review::query()->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get(['id','author','city','avatar','rating','subject','body','project_id','is_demo'])->map(fn ($review) => $this->reviewData($review)),
                'faqs'=>collect(Page::query()->where('path','/')->where('published',true)->first()?->faq ?? [])->map(fn ($item) => ['page_path'=>'/','question'=>$item['question'],'answer'=>Str::sanitizeHtml((string) $item['answer'])])->values()->all(),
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

    public function categories(): JsonResponse
    {
        return $this->cached('categories', fn () => Category::query()->with('parent')->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->get()->map(fn ($category) => $this->categoryData($category)));
    }

    public function page(Request $request): JsonResponse
    {
        $path = $request->validate(['path'=>'required|string|max:255'])['path'];
        $page = Page::query()->where('path',$path)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->first();
        if ($page) {
            return response()->json($this->pageData($page))->header('Cache-Control','public, max-age=30');
        }
        $category = Category::query()->with('parent')->where('path',$path)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
        return response()->json($this->categoryData($category))->header('Cache-Control','public, max-age=30');
    }

    public function projects(Request $request): JsonResponse
    {
        $data = $request->validate([
            'path' => 'nullable|string|max:255',
            'home' => 'nullable|boolean',
        ]);
        $path = $data['path'] ?? null;
        $home = (bool) ($data['home'] ?? false);
        $key = 'projects:'.($path ?: 'all').':'.($home ? 'home' : 'all');
        return $this->cached($key, function () use ($path, $home) {
            $query = Project::query()->with('categories.parent', 'tags', 'previewVideo')->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false));
            $query = $this->filterByCategory($query, $path);
            if ($home) {
                $query->where('show_on_home', true)->orderBy('sort_order')->limit(6);
            } else {
                $query->orderByDesc('is_featured')
                    ->orderByRaw('CASE WHEN is_featured = 1 THEN sort_order ELSE 0 END')
                    ->orderByDesc('created_at')
                    ->orderByDesc('id');
            }
            return $query->get()->map(fn ($project) => $this->projectData($project));
        });
    }

    public function projectsPage(Request $request): JsonResponse
    {
        $data = $request->validate(['path' => 'nullable|string|max:255', 'page' => 'nullable|integer|min:1|max:10000']);
        $path = $data['path'] ?? null;
        $page = (int) ($data['page'] ?? 1);
        return $this->cached('projects-page:'.($path ?: 'all').':'.$page, function () use ($path, $page) {
            $query = Project::query()->with('categories.parent', 'tags', 'previewVideo')->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->orderBy('sort_order')->orderBy('id');
            $query = $this->filterByCategory($query, $path);
            $result = $query->paginate(12, ['*'], 'page', $page);
            abort_if($page > $result->lastPage(), 404);
            return ['data' => $result->getCollection()->map(fn ($project) => $this->projectData($project)), 'current_page' => $page, 'last_page' => $result->lastPage(), 'total' => $result->total()];
        });
    }

    public function catalogFilters(Request $request): JsonResponse
    {
        $path = $request->validate(['path' => 'required|string|max:255'])['path'];
        $segment = explode('/', trim($path, '/'))[0] ?? '';
        $direction = in_array($segment, ['kuhni', 'shkafy'], true) ? $segment : 'all';
        return $this->cached('catalog-filters:'.$path, function () use ($path, $direction) {
            return ProjectTag::query()
                ->where('published', true)
                ->whereIn('direction', [$direction, 'all'])
                ->whereHas('projects', function ($query) use ($path) {
                    $query->where('published', true)
                        ->when(app()->isProduction(), fn ($q) => $q->where('is_demo', false));
                    $this->filterByCategory($query, $path);
                })
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['slug', 'name'])
                ->map(fn ($tag) => ['slug' => $tag->slug, 'name' => $tag->name])
                ->values()
                ->all();
        });
    }

    public function project(string $slug): JsonResponse
    {
        $project = Project::query()->with('categories.parent', 'tags', 'previewVideo')->where('slug',$slug)->where('published',true)->when(app()->isProduction(),fn ($q)=>$q->where('is_demo',false))->firstOrFail();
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
