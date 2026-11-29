Новая заявка №{{ $lead->id }}
@if ($createdAt)
Дата: {{ $createdAt }} МСК
@endif

Имя: {{ $lead->name ?: 'Не указано' }}
Телефон: {{ $lead->contact }}
E-mail: {{ $lead->email ?: 'Не указан' }}
Способ связи: {{ $contactMethod }}
Тип: {{ $kind }}
Форма: {{ $intent }}
Страница: {{ $lead->source_path ?: 'Не указана' }}
URL страницы: {{ $sourceUrl }}
Проект: {{ $lead->project_id ? '№'.$lead->project_id : 'Не указан' }}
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
