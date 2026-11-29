<?php

use App\Http\Responders\HoneypotJsonResponder;
use Spatie\Honeypot\SpamProtection;

return [
    'enabled' => env('HONEYPOT_ENABLED', true),
    'name_field_name' => env('HONEYPOT_NAME', 'lead_website'),
    'randomize_name_field_name' => env('HONEYPOT_RANDOMIZE', true),
    'valid_from_timestamp' => env('HONEYPOT_VALID_FROM_TIMESTAMP', true),
    'valid_from_field_name' => env('HONEYPOT_VALID_FROM', 'lead_started_at'),
    'amount_of_seconds' => (int) env('HONEYPOT_SECONDS', 2),
    'respond_to_spam_with' => HoneypotJsonResponder::class,
    'honeypot_fields_required_for_all_forms' => true,
    'spam_protection' => SpamProtection::class,
    'with_csp' => env('HONEYPOT_WITH_CSP', false),
];
