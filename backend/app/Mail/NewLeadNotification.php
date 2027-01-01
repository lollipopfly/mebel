<?php

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewLeadNotification extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Lead $lead) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Mebel: заявка №{$this->lead->id}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'mail.leads.new',
            text: 'mail.leads.new-text',
            with: [
                'kind' => $this->kindLabel(),
                'intent' => $this->intentLabel(),
                'ctaPlacement' => $this->lead->ctaPlacementLabel(),
                'projectTitle' => $this->lead->project?->title,
                'projectUrl' => $this->projectUrl(),
                'contactMethod' => $this->lead->contact_method === 'messenger' ? 'Мессенджер' : 'Телефон',
                'createdAt' => $this->lead->created_at
                    ?->copy()
                    ->timezone(config('services.leads.timezone', 'Europe/Moscow'))
                    ->format('d.m.Y H:i'),
                'sourceUrl' => $this->sourceUrl(),
                'adminUrl' => route('filament.admin.resources.leads.edit', ['record' => $this->lead->id]),
                'attachments' => collect($this->lead->attachments ?? [])
                    ->map(fn (string $path, int $index): array => [
                        'name' => basename($path),
                        'url' => route('admin.leads.file', [$this->lead, $index]),
                    ])
                    ->values()
                    ->all(),
            ],
        );
    }

    private function kindLabel(): string
    {
        return match ($this->lead->kind) {
            'kitchen' => 'Кухня',
            'wardrobe' => 'Шкаф',
            null, '', 'consultation' => 'Консультация',
            default => (string) $this->lead->kind,
        };
    }

    private function intentLabel(): string
    {
        return match ($this->lead->form_intent) {
            'home_3d' => '3D-проект на главной',
            '3d_project' => '3D-проект',
            'header_calc' => 'Расчёт в шапке',
            'calculation' => 'Расчёт стоимости(через контент)',
            'project_request' => 'Заявка по проекту',
            'contact' => 'Контактная форма',
            'measurement' => 'Замер',
            default => 'Расчёт стоимости',
        };
    }

    private function sourceUrl(): string
    {
        $path = $this->lead->source_path ?: '/';

        return rtrim((string) config('services.frontend.url'), '/').'/'.ltrim($path, '/');
    }

    private function projectUrl(): ?string
    {
        if (!$this->lead->project)
            return null;

        return rtrim((string) config('services.frontend.url'), '/').'/raboty/'.$this->lead->project->slug.'/';
    }
}
