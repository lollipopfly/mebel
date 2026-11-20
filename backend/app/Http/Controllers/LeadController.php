<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Jobs\NotifyLead;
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
            'request_id'=>'required|uuid', 'contact'=>['required','string','min:10','max:25','regex:/^\+?[0-9()\s-]+$/u'],
            'contact_method'=>['required',Rule::in(['phone','messenger'])],
            'kind'=>['nullable',Rule::in(['kitchen','wardrobe','consultation'])],
            'locality'=>'nullable|string|max:120', 'district'=>'nullable|string|max:120',
            'message'=>'nullable|string|max:3000', 'source_path'=>'required|string|max:255',
            'project_id'=>'nullable|integer|exists:projects,id', 'consent'=>'accepted',
            'consent_version'=>'required|string|max:30',
            'files'=>'array|max:5', 'files.*'=>'file|max:10240|mimetypes:image/jpeg,image/png,image/webp,application/pdf',
        ]);
        if ($existing = Lead::query()->where('request_id',$data['request_id'])->first()) return response()->json(['id'=>$existing->id,'accepted'=>true]);
        $files = [];
        foreach ($request->file('files',[]) as $file) $files[] = $file->store('leads/'.$data['request_id'], 'local');
        $lead = Lead::create([
            'request_id'=>$data['request_id'],'contact'=>$data['contact'],'contact_method'=>$data['contact_method'],
            'kind'=>$data['kind']??null,'locality'=>$data['locality']??null,'district'=>$data['district']??null,
            'message'=>$data['message']??null,'source_path'=>$data['source_path'],'project_id'=>$data['project_id']??null,
            'attachments'=>$files,'consent'=>true,'consent_version'=>$data['consent_version'],
            'is_demo'=>config('app.env')!=='production',
            'notification_status'=>config('services.leads.email') ? 'pending' : 'not_configured',
        ]);
        if (config('services.leads.email')) NotifyLead::dispatch($lead->id);
        return response()->json(['id'=>$lead->id,'accepted'=>true],201);
    }
}
