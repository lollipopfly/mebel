<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    @media only screen and (max-width: 600px) {
      .email-shell { padding: 16px 8px !important; }
      .email-card { border-radius: 12px !important; }
      .email-header, .email-body { padding: 24px 20px !important; }
      .field-label, .field-value { display: block !important; width: auto !important; padding-left: 0 !important; padding-right: 0 !important; }
      .field-label { padding-top: 12px !important; padding-bottom: 2px !important; border-bottom: 0 !important; }
      .field-value { padding-top: 2px !important; }
      .email-cta { display: block !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#f3f0e9;color:#24221e;font-family:Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-shell" style="background:#f3f0e9;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-card" style="max-width:680px;background:#fcfaf5;border:1px solid #d9d0c4;border-radius:20px;overflow:hidden;">
          <tr>
            <td class="email-header" style="padding:28px 30px;background:#2f2c26;color:#fcfaf5;">
              <div style="font-size:13px;line-height:20px;color:#d4cabc;">Новая заявка</div>
              <h1 style="margin:6px 0 0;font-size:30px;line-height:36px;font-weight:600;">№{{ $lead->id }}</h1>
              @if ($createdAt)
                <div style="margin-top:10px;font-size:14px;line-height:20px;color:#d4cabc;">{{ $createdAt }} МСК</div>
              @endif
            </td>
          </tr>
          <tr>
            <td class="email-body" style="padding:28px 30px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                @foreach ([
                  'Имя' => $lead->name ?: 'Не указано',
                  'Email' => $lead->email ?: 'Не указан',
                  'Телефон' => $lead->contact,
                  'Способ связи' => $contactMethod,
                  'Тип' => $kind,
                  'Форма' => $intent,
                  'Источник CTA' => $ctaPlacement ?: 'Не указан',
                  'Страница' => $lead->source_path ?: 'Не указана',
                  'Проект' => $projectTitle
                    ? '«'.$projectTitle.'»'.($lead->project_id ? ' (№'.$lead->project_id.')' : '')
                    : 'Не указан',
                  'Согласие' => $lead->consent ? 'Получено, версия '.$lead->consent_version : 'Не получено',
                  'Режим' => $lead->is_demo ? 'Демонстрационные данные' : 'Рабочие данные',
                ] as $label => $value)
                  <tr>
                    <td class="field-label" style="width:150px;padding:10px 16px 10px 0;border-bottom:1px solid #e6dfd5;color:#625c52;font-size:13px;line-height:20px;vertical-align:top;">{{ $label }}</td>
                    <td class="field-value" style="padding:10px 0;border-bottom:1px solid #e6dfd5;font-size:15px;line-height:22px;vertical-align:top;">
                      @if ($label === 'Телефон')
                        <a href="tel:{{ preg_replace('/[^+\d]/', '', $lead->contact) }}" style="color:#a84426;text-decoration:none;">{{ $value }}</a>
                      @elseif ($label === 'Email' && $lead->email)
                        <a href="mailto:{{ $lead->email }}" style="color:#a84426;text-decoration:none;">{{ $value }}</a>
                      @elseif ($label === 'Страница')
                        <a href="{{ $sourceUrl }}" style="color:#a84426;text-decoration:none;">{{ $value }}</a>
                      @elseif ($label === 'Проект' && $projectUrl)
                        <a href="{{ $projectUrl }}" style="color:#a84426;text-decoration:none;">{{ $value }}</a>
                      @else
                        {{ $value }}
                      @endif
                    </td>
                  </tr>
                @endforeach
              </table>

              @if ($lead->message)
                <h2 style="margin:26px 0 8px;font-size:18px;line-height:24px;">Сообщение</h2>
                <div style="padding:16px 18px;background:#f2f1ec;border-radius:12px;font-size:15px;line-height:24px;white-space:pre-line;">{{ $lead->message }}</div>
              @endif

              @if (count($attachments))
                <h2 style="margin:26px 0 8px;font-size:18px;line-height:24px;">Вложения</h2>
                <ul style="margin:0;padding-left:20px;font-size:15px;line-height:24px;">
                  @foreach ($attachments as $attachment)
                    <li style="margin-bottom:6px;"><a href="{{ $attachment['url'] }}" style="color:#a84426;">{{ $attachment['name'] }}</a></li>
                  @endforeach
                </ul>
              @endif

              <div style="margin-top:28px;">
                <a href="{{ $adminUrl }}" class="email-cta" style="display:inline-block;padding:14px 22px;border-radius:999px;background:#2f2c26;color:#ffffff;font-size:15px;line-height:20px;font-weight:600;text-decoration:none;">Открыть заявку в админке</a>
              </div>

              <p style="margin:24px 0 0;color:#625c52;font-size:12px;line-height:18px;">Технический идентификатор: {{ $lead->request_id }}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
