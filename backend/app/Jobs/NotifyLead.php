<?php
namespace App\Jobs;

use App\Mail\NewLeadNotification;
use App\Models\Lead;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Throwable;

class NotifyLead implements ShouldQueue
{
    use Queueable;
    public int $tries = 3;
    public array $backoff = [60, 300, 900];

    public function __construct(public int $leadId) {}

    public function handle(): void
    {
        $lead = Lead::with('project')->findOrFail($this->leadId);
        $address = config('services.leads.email');
        if (!$address) { $lead->update(['notification_status'=>'not_configured']); return; }
        try {
            Mail::to($address)->send(new NewLeadNotification($lead));
            $lead->update(['notification_status'=>'sent']);
        } catch (Throwable $e) {
            $lead->update(['notification_status'=>'failed']);
            throw $e;
        }
    }
}
