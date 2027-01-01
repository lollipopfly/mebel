<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Jobs\NotifyLead;
use App\Jobs\NotifyLeadByTelegram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class LeadController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        abort_unless(config('services.frontend.key') && hash_equals((string) config('services.frontend.key'), (string) $request->header('X-Frontend-Key')), 403);
        $data = $request->validate([
            'request_id'=>'required|uuid', 'name'=>'nullable|string|max:120',
            'email'=>'nullable|email:rfc|max:254',
            'contact'=>[
                'required',
                'string',
                'max:25',
                'regex:/^\+?[0-9()\s-]+$/u',
                function (string $attribute, mixed $value, \Closure $fail) {
                    if (strlen(preg_replace('/\D+/', '', (string) $value)) !== 11) {
                        $fail('Введите номер телефона полностью: 11 цифр.');
                    }
                },
            ],
            'contact_method'=>['required',Rule::in(['phone','messenger'])],
            'kind'=>['nullable','string','max:100'],
            'cta_placement'=>['nullable','string','max:100'],
            'form_intent'=>['nullable',Rule::in(['calculation','header_calc','home_3d','3d_project','catalog_help','project_request','contact','measurement'])],
            'message'=>'nullable|string|max:3000', 'source_path'=>'required|string|max:255',
            'project_id'=>'nullable|integer|exists:projects,id', 'consent'=>'accepted',
            'consent_version'=>'required|string|max:30',
            'files'=>'array|max:5', 'files.*'=>'file|max:10240|mimetypes:image/jpeg,image/png,image/webp,application/pdf',
        ], [
            'name.string'=>'Имя указано в неверном формате.',
            'name.max'=>'Имя слишком длинное.',
            'email.email'=>'Введите корректный адрес электронной почты.',
            'email.max'=>'Адрес электронной почты слишком длинный.',
            'contact.required'=>'Введите номер телефона.',
            'contact.string'=>'Номер телефона указан в неверном формате.',
            'contact.max'=>'Номер телефона слишком длинный.',
            'contact.regex'=>'Введите номер в формате +7 (999) 123-45-67.',
            'contact_method.required'=>'Укажите способ связи.',
            'contact_method.in'=>'Выберите доступный способ связи.',
            'kind.in'=>'Выберите доступный тип мебели.',
            'form_intent.in'=>'Не удалось определить форму заявки. Обновите страницу и повторите отправку.',
            'message.string'=>'Комментарий указан в неверном формате.',
            'message.max'=>'Комментарий слишком длинный.',
            'source_path.required'=>'Не удалось определить страницу отправки. Обновите страницу и повторите отправку.',
            'source_path.max'=>'Адрес страницы отправки слишком длинный.',
            'project_id.integer'=>'Проект указан неверно.',
            'project_id.exists'=>'Проект не найден. Обновите страницу и повторите отправку.',
            'consent.accepted'=>'Подтвердите согласие на обработку персональных данных.',
            'consent_version.required'=>'Не удалось подтвердить актуальность согласия. Обновите страницу.',
            'files.array'=>'Не удалось прочитать прикреплённые файлы. Попробуйте выбрать их снова.',
            'files.max'=>'Можно прикрепить не более 5 файлов.',
            'files.*.file'=>'Не удалось загрузить файл. Проверьте формат и размер.',
            'files.*.uploaded'=>'Не удалось загрузить файл. Максимальный размер — 10 МБ.',
            'files.*.max'=>'Каждый файл должен быть не больше 10 МБ.',
            'files.*.mimetypes'=>'Можно прикрепить только JPG, PNG, WebP или PDF.',
        ]);
        if ($existing = Lead::query()->where('request_id',$data['request_id'])->first()) return response()->json(['id'=>$existing->id,'accepted'=>true]);
        $files = [];
        foreach ($request->file('files',[]) as $file) $files[] = $file->store('leads/'.$data['request_id'], 'local');
        $emailConfigured = (bool) config('services.leads.email');
        $telegramConfigured = (bool) config('services.telegram.enabled')
            && (bool) config('services.telegram.bot_token')
            && (bool) config('services.telegram.chat_id');
        $lead = Lead::create([
            'request_id'=>$data['request_id'],'name'=>$data['name']??null,
            'email'=>$data['email']??null,
            'contact'=>$data['contact'],'contact_method'=>$data['contact_method'],
            'kind'=>$data['kind']??null,'cta_placement'=>$data['cta_placement']??null,'message'=>$data['message']??null,'source_path'=>$data['source_path'],'project_id'=>$data['project_id']??null,
            'form_intent'=>$data['form_intent']??'calculation',
            'attachments'=>$files,'consent'=>true,'consent_version'=>$data['consent_version'],
            'is_demo'=>config('app.env')!=='production',
            'notification_status'=>$emailConfigured ? 'pending' : 'not_configured',
            'telegram_status'=>$telegramConfigured ? 'pending' : 'not_configured',
        ]);
        if ($emailConfigured) NotifyLead::dispatch($lead->id);
        if ($telegramConfigured) NotifyLeadByTelegram::dispatch($lead->id);
        return response()->json(['id'=>$lead->id,'accepted'=>true],201);
    }
}
