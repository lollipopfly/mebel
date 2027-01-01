Новая заявка №{{ $lead->id }}
@if ($createdAt)
Дата: {{ $createdAt }} МСК
@endif

Имя: {{ $lead->name ?: 'Не указано' }}
Email: {{ $lead->email ?: 'Не указан' }}
Телефон: {{ $lead->contact }}
Способ связи: {{ $contactMethod }}
Тип: {{ $kind }}
Форма: {{ $intent }}
@if ($ctaPlacement)
Источник CTA: {{ $ctaPlacement }}
@endif
Страница: {{ $lead->source_path ?: 'Не указана' }}
URL страницы: {{ $sourceUrl }}
Проект: {{ $projectTitle ? '«'.$projectTitle.'»'.($lead->project_id ? ' (№'.$lead->project_id.')' : '') : 'Не указан' }}
@if ($projectUrl)
URL проекта: {{ $projectUrl }}
@endif
Согласие: {{ $lead->consent ? 'Получено, версия '.$lead->consent_version : 'Не получено' }}
Режим: {{ $lead->is_demo ? 'Демонстрационные данные' : 'Рабочие данные' }}

@if ($lead->message)
Сообщение:
{{ $lead->message }}
@endif

@if (count($attachments))
Вложения:
@foreach ($attachments as $attachment)
- {{ $attachment['name'] }}: {{ $attachment['url'] }}
@endforeach
@endif

Открыть заявку в админке:
{{ $adminUrl }}

Технический идентификатор: {{ $lead->request_id }}
