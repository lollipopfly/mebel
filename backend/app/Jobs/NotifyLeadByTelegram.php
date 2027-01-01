<?php

namespace App\Jobs;

use App\Models\Lead;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class NotifyLeadByTelegram implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public array $backoff = [60, 300, 900];

    public function __construct(public int $leadId) {}

    public function handle(): void
    {
        $lead = Lead::with('project')->findOrFail($this->leadId);
        $token = (string) config('services.telegram.bot_token');
        $chatId = (string) config('services.telegram.chat_id');

        if (! config('services.telegram.enabled') || ! $token || ! $chatId) {
            $lead->update(['telegram_status' => 'not_configured']);

            return;
        }

        try {
            $response = Http::asForm()
                ->acceptJson()
                ->timeout(10)
                ->post("https://api.telegram.org/bot{$token}/sendMessage", [
                    'chat_id' => $chatId,
                    'text' => $this->message($lead),
                    'disable_web_page_preview' => true,
                ]);

            if (! $response->successful() || ! $response->json('ok')) {
                $description = (string) $response->json('description', 'Неизвестная ошибка');

                throw new RuntimeException("Telegram API: HTTP {$response->status()}. {$description}");
            }

            $lead->update(['telegram_status' => 'sent']);
        } catch (Throwable $e) {
            $lead->update(['telegram_status' => 'failed']);

            $safeMessage = Str::replace($token, '[redacted]', $e->getMessage());

            throw new RuntimeException($safeMessage);
        }
    }

    private function message(Lead $lead): string
    {
        $kind = match ($lead->kind) {
            'kitchen' => 'Кухня',
            'wardrobe' => 'Шкаф',
            null, '', 'consultation' => 'Консультация',
            default => (string) $lead->kind,
        };
        $intent = match ($lead->form_intent) {
            'home_3d' => '3D-проект на главной',
            '3d_project' => '3D-проект',
            'header_calc' => 'Расчёт в шапке',
            'calculation' => 'Расчёт стоимости(через контент)',
            'project_request' => 'Заявка по проекту',
            'contact' => 'Контактная форма',
            'measurement' => 'Замер',
            default => 'Расчёт стоимости',
        };

        $lines = [
            "🔔 Новая заявка №{$lead->id}",
            '',
            "Имя: {$lead->name}",
            "Телефон: {$lead->contact}",
            'Email: '.($lead->email ?: 'не указан'),
        ];

        $lines[] = "Тип: {$kind}";
        $lines[] = "Форма: {$intent}";
        if ($lead->ctaPlacementLabel()) {
            $lines[] = 'Источник CTA: '.$lead->ctaPlacementLabel();
        }
        $lines[] = 'Страница: '.($lead->source_path ?: 'не указана');
        if ($lead->project) {
            $lines[] = "Проект: «{$lead->project->title}»";
            $lines[] = rtrim((string) config('services.frontend.url'), '/').'/raboty/'.$lead->project->slug.'/';
        }

        if ($lead->message) {
            $lines[] = '';
            $lines[] = 'Сообщение:';
            $lines[] = Str::limit($lead->message, 3000);
        }

        return implode("\n", $lines);
    }
}
