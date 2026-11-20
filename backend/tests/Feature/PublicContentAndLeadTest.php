<?php

namespace Tests\Feature;

use App\Jobs\NotifyLead;
use App\Models\{Lead, Page, Project, FurnitureModel, Setting, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Cache;
use RuntimeException;
use Tests\TestCase;

class PublicContentAndLeadTest extends TestCase
{
    use RefreshDatabase;

    public function test_published_pages_are_visible_and_drafts_are_not(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->getJson('/api/v1/page?path=%2Fkuhni%2F')->assertOk()->assertJsonPath('path','/kuhni/');
        Page::where('path','/kuhni/')->update(['published'=>false]);
        $this->getJson('/api/v1/page?path=%2Fkuhni%2F')->assertNotFound();
        $this->getJson('/api/v1/page?path=%2Funknown%2F')->assertNotFound();
    }

    public function test_lead_is_saved_once_and_notification_failure_does_not_remove_it(): void
    {
        config()->set('services.frontend.key','test-key');
        config()->set('services.leads.email',null);
        $payload = ['request_id'=>'a49bc0a3-4388-442c-a953-cccf56f64c69','contact'=>'+7 000 000-00-00','contact_method'=>'phone','kind'=>'kitchen','locality'=>'Село Тестовое','source_path'=>'/kuhni/','consent'=>true,'consent_version'=>'2026-11-09'];
        $this->withHeader('X-Frontend-Key','test-key')->postJson('/api/v1/leads',$payload)->assertCreated()->assertJsonPath('accepted',true);
        $this->withHeader('X-Frontend-Key','test-key')->postJson('/api/v1/leads',$payload)->assertOk();
        $this->assertDatabaseCount('leads',1);
        $lead = Lead::firstOrFail();
        config()->set('services.leads.email','owner@example.test');
        Mail::shouldReceive('raw')->once()->andThrow(new RuntimeException('Mail service down'));
        try { (new NotifyLead($lead->id))->handle(); } catch (RuntimeException) {}
        $this->assertDatabaseHas('leads',['id'=>$lead->id,'notification_status'=>'failed']);
    }

    public function test_editorial_change_invalidates_cached_list_and_slug_history_is_direct(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->getJson('/api/v1/pages')->assertOk();
        $page = Page::where('path', '/kuhni/uglovye/')->firstOrFail();
        $before = Cache::get('public:version');
        $page->update(['h1' => 'Угловые кухни для проверки', 'path' => '/kuhni/uglovye-test/']);
        $this->assertNotEquals($before, Cache::get('public:version'));
        $this->getJson('/api/v1/redirect?path=%2Fkuhni%2Fuglovye%2F')->assertOk()->assertJsonPath('target_path', '/kuhni/uglovye-test/');
        $page->update(['path' => '/kuhni/uglovye-final/']);
        $this->getJson('/api/v1/redirect?path=%2Fkuhni%2Fuglovye%2F')->assertJsonPath('target_path', '/kuhni/uglovye-final/');
        $this->assertTrue(collect($this->getJson('/api/v1/pages')->json())->contains(fn ($row) => $row['h1'] === 'Угловые кухни для проверки'));
    }

    public function test_model_is_available_only_when_published(): void
    {
        $this->seed(DatabaseSeeder::class);
        $slug = 'kuhnya-svetlye-fasady';
        $this->getJson('/api/v1/models/'.$slug)->assertOk()->assertJsonPath('price_type', 'request');
        FurnitureModel::where('slug', $slug)->firstOrFail()->update(['published' => false]);
        $this->getJson('/api/v1/models/'.$slug)->assertNotFound();
    }

    public function test_admin_can_open_editor_but_regular_user_cannot(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $visitor = User::factory()->create(['is_admin' => false]);
        $this->actingAs($admin)->get('/admin/furniture-models/create')->assertOk();
        $this->actingAs($visitor)->get('/admin/furniture-models/create')->assertForbidden();
    }

    public function test_project_catalog_has_distinct_linkable_pages(): void
    {
        $this->seed(DatabaseSeeder::class);
        $source = Project::firstOrFail();
        for ($i = 0; $i < 6; $i++) {
            $copy = $source->replicate();
            $copy->slug = 'additional-'.$i;
            $copy->save();
        }
        $first = $this->getJson('/api/v1/projects-page?page=1')->assertOk()->assertJsonPath('last_page', 2)->json('data');
        $second = $this->getJson('/api/v1/projects-page?page=2')->assertOk()->assertJsonCount(1, 'data')->json('data');
        $this->assertEmpty(array_intersect(array_column($first, 'id'), array_column($second, 'id')));
        $this->getJson('/api/v1/projects-page?page=3')->assertNotFound();
    }

    public function test_sitemap_feed_lists_only_published_indexable_records(): void
    {
        $this->seed(DatabaseSeeder::class);
        Page::where('path', '/kuhni/')->firstOrFail()->update(['indexable' => true]);
        Page::where('path', '/shkafy/')->firstOrFail()->update(['indexable' => true, 'published' => false]);
        $paths = array_column($this->getJson('/api/v1/sitemap')->assertOk()->json(), 'path');
        $this->assertContains('/kuhni/', $paths);
        $this->assertNotContains('/shkafy/', $paths);
    }

    public function test_home_copy_changes_without_stale_site_response(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->getJson('/api/v1/site')->assertOk();
        $home = Setting::where('key', 'home')->firstOrFail();
        $copy = $home->value;
        $copy['hero_line_1'] = 'Новая редакторская строка';
        $home->update(['value' => $copy]);
        $this->getJson('/api/v1/site')->assertOk()->assertJsonPath('settings.home.hero_line_1', 'Новая редакторская строка');
    }
}
