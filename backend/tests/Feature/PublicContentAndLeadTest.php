<?php

namespace Tests\Feature;

use App\Jobs\NotifyLead;
use App\Jobs\NotifyLeadByTelegram;
use App\Mail\NewLeadNotification;
use App\Models\{Lead, Page, Category, Project, Setting, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use RuntimeException;
use Spatie\Honeypot\Honeypot;
use Tests\TestCase;

class PublicContentAndLeadTest extends TestCase
{
    use RefreshDatabase;

    public function test_published_pages_are_visible_and_drafts_are_not(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->getJson('/api/v1/page?path=%2Fkuhni%2F')->assertOk()->assertJsonPath('path','/kuhni/');
        Category::where('path','/kuhni/')->update(['published'=>false]);
        $this->getJson('/api/v1/page?path=%2Fkuhni%2F')->assertNotFound();
        $this->getJson('/api/v1/page?path=%2Funknown%2F')->assertNotFound();
    }

    public function test_lead_is_saved_once_and_notification_failure_does_not_remove_it(): void
    {
        config()->set('services.frontend.key','test-key');
        config()->set('services.leads.email',null);
        config()->set('honeypot.amount_of_seconds',0);
        $payload = ['request_id'=>'a49bc0a3-4388-442c-a953-cccf56f64c69','name'=>'Тест','contact'=>'+7 000 000-00-00','contact_method'=>'phone','kind'=>'kitchen','form_intent'=>'header_calc','source_path'=>'/kuhni/','consent'=>true,'consent_version'=>'2026-11-09'];
        $honeypot = app(Honeypot::class)->toArray();
        $payload[$honeypot['nameFieldName']] = '';
        $payload[$honeypot['validFromFieldName']] = $honeypot['encryptedValidFrom'];
        $this->withHeader('X-Frontend-Key','test-key')->postJson('/api/v1/leads',$payload)->assertCreated()->assertJsonPath('accepted',true);
        $this->withHeader('X-Frontend-Key','test-key')->postJson('/api/v1/leads',$payload)->assertOk();
        $this->assertDatabaseCount('leads',1);
        $lead = Lead::firstOrFail();
        $this->assertSame('header_calc', $lead->form_intent);
        config()->set('services.leads.email','owner@example.test');
        Mail::shouldReceive('to')->once()->andThrow(new RuntimeException('Mail service down'));
        try { (new NotifyLead($lead->id))->handle(); } catch (RuntimeException) {}
        $this->assertDatabaseHas('leads',['id'=>$lead->id,'notification_status'=>'failed']);
    }

    public function test_contact_lead_stores_optional_email_and_message(): void
    {
        config()->set('services.frontend.key', 'test-key');
        config()->set('services.leads.email', null);
        config()->set('services.telegram.enabled', false);
        config()->set('honeypot.amount_of_seconds', 0);
        $payload = [
            'request_id' => 'd49bc0a3-4388-442c-a953-cccf56f64c69',
            'name' => 'Анна',
            'email' => 'anna@example.test',
            'contact' => '+7 (927) 123-45-67',
            'contact_method' => 'phone',
            'kind' => 'consultation',
            'form_intent' => 'contact',
            'message' => 'Нужна угловая кухня.',
            'source_path' => '/kontakty/',
            'consent' => true,
            'consent_version' => '2026-12-08',
        ];
        $honeypot = app(Honeypot::class)->toArray();
        $payload[$honeypot['nameFieldName']] = '';
        $payload[$honeypot['validFromFieldName']] = $honeypot['encryptedValidFrom'];

        $this->withHeader('X-Frontend-Key', 'test-key')
            ->postJson('/api/v1/leads', $payload)
            ->assertCreated()
            ->assertJsonPath('accepted', true);

        $this->assertDatabaseHas('leads', [
            'email' => 'anna@example.test',
            'form_intent' => 'contact',
            'message' => 'Нужна угловая кухня.',
            'source_path' => '/kontakty/',
        ]);
    }

    public function test_contact_lead_rejects_invalid_email(): void
    {
        config()->set('services.frontend.key', 'test-key');
        config()->set('services.leads.email', null);
        config()->set('honeypot.amount_of_seconds', 0);
        $payload = [
            'request_id' => 'e49bc0a3-4388-442c-a953-cccf56f64c69',
            'email' => 'not-an-email',
            'contact' => '+7 (927) 123-45-67',
            'contact_method' => 'phone',
            'form_intent' => 'contact',
            'source_path' => '/kontakty/',
            'consent' => true,
            'consent_version' => '2026-12-08',
        ];
        $honeypot = app(Honeypot::class)->toArray();
        $payload[$honeypot['nameFieldName']] = '';
        $payload[$honeypot['validFromFieldName']] = $honeypot['encryptedValidFrom'];

        $this->withHeader('X-Frontend-Key', 'test-key')
            ->postJson('/api/v1/leads', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_contact_lead_queues_email_and_telegram_notifications(): void
    {
        config()->set('services.frontend.key', 'test-key');
        config()->set('services.leads.email', 'owner@example.test');
        config()->set('services.telegram.enabled', true);
        config()->set('services.telegram.bot_token', 'test-token');
        config()->set('services.telegram.chat_id', '9870350');
        config()->set('honeypot.amount_of_seconds', 0);
        Queue::fake();
        $payload = [
            'request_id' => 'f49bc0a3-4388-442c-a953-cccf56f64c69',
            'email' => 'client@example.test',
            'contact' => '+7 (927) 123-45-67',
            'contact_method' => 'phone',
            'form_intent' => 'contact',
            'source_path' => '/kontakty/',
            'consent' => true,
            'consent_version' => '2026-12-08',
        ];
        $honeypot = app(Honeypot::class)->toArray();
        $payload[$honeypot['nameFieldName']] = '';
        $payload[$honeypot['validFromFieldName']] = $honeypot['encryptedValidFrom'];

        $this->withHeader('X-Frontend-Key', 'test-key')
            ->postJson('/api/v1/leads', $payload)
            ->assertCreated();

        Queue::assertPushed(NotifyLead::class);
        Queue::assertPushed(NotifyLeadByTelegram::class);
        $this->assertDatabaseHas('leads', [
            'email' => 'client@example.test',
            'notification_status' => 'pending',
            'telegram_status' => 'pending',
        ]);
    }

    public function test_email_notification_contains_all_lead_details(): void
    {
        $this->seed(DatabaseSeeder::class);
        config()->set('services.leads.email', 'owner@example.test');
        config()->set('services.frontend.url', 'https://mebel.example/');
        Mail::fake();
        $lead = Lead::create([
            'request_id' => (string) Str::uuid(),
            'name' => 'Иван',
            'email' => 'ivan@example.test',
            'contact' => '+7 (927) 123-45-67',
            'contact_method' => 'phone',
            'kind' => 'kitchen',
            'form_intent' => 'home_3d',
            'source_path' => '/kuhni/uglovye/',
            'message' => "Нужна угловая кухня.\nСветлые фасады.",
            'project_id' => Project::firstOrFail()->id,
            'attachments' => ['leads/test/plan.pdf'],
            'consent' => true,
            'consent_version' => '2026-11-09',
            'is_demo' => false,
        ]);

        (new NotifyLead($lead->id))->handle();

        $this->assertDatabaseHas('leads', ['id' => $lead->id, 'notification_status' => 'sent']);
        Mail::assertSent(NewLeadNotification::class);
        $mail = Mail::sent(NewLeadNotification::class)->first();
        $html = $mail->render();
        $this->assertTrue($mail->hasTo('owner@example.test'));
        $this->assertStringContainsString('Иван', $html);
        $this->assertStringContainsString('ivan@example.test', $html);
        $this->assertStringContainsString('+7 (927) 123-45-67', $html);
        $this->assertStringContainsString('угловая', $html);
        $this->assertStringContainsString('https://mebel.example/kuhni/uglovye/', $html);
        $this->assertStringContainsString("/admin/leads/{$lead->id}/edit", $html);
        $this->assertStringContainsString('plan.pdf', $html);
        $this->assertStringContainsString('@media only screen and (max-width: 600px)', $html);
    }

    public function test_honeypot_blocks_missing_or_filled_fields(): void
    {
        config()->set('services.frontend.key', 'test-key');
        config()->set('services.leads.email', null);
        config()->set('honeypot.amount_of_seconds', 0);
        $payload = [
            'request_id' => 'b49bc0a3-4388-442c-a953-cccf56f64c69',
            'contact' => '+7 000 000-00-00',
            'contact_method' => 'phone',
            'source_path' => '/',
            'consent' => true,
            'consent_version' => '2026-11-09',
        ];

        $this->withHeader('X-Frontend-Key', 'test-key')
            ->postJson('/api/v1/leads', $payload)
            ->assertStatus(422)
            ->assertJsonPath('accepted', false);

        $honeypot = app(Honeypot::class)->toArray();
        $payload[$honeypot['nameFieldName']] = 'spam';
        $payload[$honeypot['validFromFieldName']] = $honeypot['encryptedValidFrom'];

        $this->withHeader('X-Frontend-Key', 'test-key')
            ->postJson('/api/v1/leads', $payload)
            ->assertStatus(422)
            ->assertJsonPath('accepted', false);

        $this->assertDatabaseCount('leads', 0);
    }

    public function test_telegram_notification_is_sent_as_safe_plain_text(): void
    {
        config()->set('services.telegram.enabled', true);
        config()->set('services.telegram.bot_token', 'test-token');
        config()->set('services.telegram.chat_id', '9870350');
        Http::fake([
            'api.telegram.org/*' => Http::response(['ok' => true]),
        ]);
        $lead = Lead::create([
            'request_id' => (string) Str::uuid(),
            'name' => 'Тест',
            'email' => 'client@example.test',
            'contact' => '+7 (927) 123-45-67',
            'contact_method' => 'phone',
            'kind' => 'kitchen',
            'form_intent' => 'contact',
            'source_path' => '/',
            'message' => '<b>Нужна кухня</b>',
            'attachments' => [],
            'consent' => true,
            'consent_version' => '2026-11-09',
            'telegram_status' => 'pending',
            'is_demo' => true,
        ]);

        (new NotifyLeadByTelegram($lead->id))->handle();

        $this->assertDatabaseHas('leads', ['id' => $lead->id, 'telegram_status' => 'sent']);
        Http::assertSent(fn (ClientRequest $request): bool => str_contains($request->url(), '/sendMessage')
            && $request['chat_id'] === '9870350'
            && str_contains($request['text'], 'Новая заявка')
            && str_contains($request['text'], 'client@example.test')
            && str_contains($request['text'], 'Контактная форма')
            && str_contains($request['text'], '<b>Нужна кухня</b>')
            && ! array_key_exists('parse_mode', $request->data()));
    }

    public function test_editorial_change_invalidates_cached_list_and_slug_history_is_direct(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->getJson('/api/v1/categories')->assertOk();
        $category = Category::where('path', '/kuhni/uglovye/')->firstOrFail();
        $before = Cache::get('public:version');
        $category->update(['h1' => 'Угловые кухни для проверки', 'path' => '/kuhni/uglovye-test/']);
        $this->assertNotEquals($before, Cache::get('public:version'));
        $this->getJson('/api/v1/redirect?path=%2Fkuhni%2Fuglovye%2F')->assertOk()->assertJsonPath('target_path', '/kuhni/uglovye-test/');
        $category->update(['path' => '/kuhni/uglovye-final/']);
        $this->getJson('/api/v1/redirect?path=%2Fkuhni%2Fuglovye%2F')->assertJsonPath('target_path', '/kuhni/uglovye-final/');
        $this->assertTrue(collect($this->getJson('/api/v1/categories')->json())->contains(fn ($row) => $row['h1'] === 'Угловые кухни для проверки'));
    }

    public function test_admin_can_open_editor_but_regular_user_cannot(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $visitor = User::factory()->create(['is_admin' => false]);
        $this->actingAs($admin)->get('/admin/projects/create')->assertOk();
        $this->actingAs($visitor)->get('/admin/projects/create')->assertForbidden();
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

    public function test_works_are_sorted_featured_then_newest(): void
    {
        $this->seed(DatabaseSeeder::class);
        $featuredFirst = Project::where('slug', 'pryamaya-kuhnya-studiya')->firstOrFail();
        $featuredFirst->update(['is_featured' => true, 'sort_order' => 1]);
        $featuredSecond = Project::where('slug', 'uglovaya-kuhnya-mdf')->firstOrFail();
        $featuredSecond->update(['is_featured' => true, 'sort_order' => 2]);
        $newest = Project::where('slug', 'shkaf-uteplennaya-lodzhiya')->firstOrFail();
        $newest->update(['created_at' => '2026-12-20 12:00:00']);

        $ids = collect($this->getJson('/api/v1/projects')->assertOk()->json())->pluck('id')->all();

        $this->assertSame([$featuredFirst->id, $featuredSecond->id, $newest->id], array_slice($ids, 0, 3));
    }

    public function test_sitemap_feed_lists_only_published_indexable_records(): void
    {
        $this->seed(DatabaseSeeder::class);
        Category::where('path', '/kuhni/')->firstOrFail()->update(['indexable' => true]);
        Category::where('path', '/shkafy/')->firstOrFail()->update(['indexable' => true, 'published' => false]);
        $paths = array_column($this->getJson('/api/v1/sitemap')->assertOk()->json(), 'path');
        $this->assertContains('/kuhni/', $paths);
        $this->assertNotContains('/shkafy/', $paths);
    }

    public function test_brand_setting_changes_without_stale_site_response(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->getJson('/api/v1/site')
            ->assertOk()
            ->assertJsonPath('settings.brand.email', 'lollipop.fly@yandex.ru');
        $brand = Setting::where('key', 'brand')->firstOrFail();
        $value = $brand->value;
        $value['name'] = 'Новое имя';
        $brand->update(['value' => $value]);
        $site = $this->getJson('/api/v1/site')->assertOk()->json();
        $this->assertSame('Новое имя', $site['settings']['brand']['name']);
        $this->assertArrayNotHasKey('home', $site['settings']);
    }
}
