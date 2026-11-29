<?php

namespace App\Http\Responders;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Spatie\Honeypot\SpamResponder\SpamResponder;

class HoneypotJsonResponder implements SpamResponder
{
    public function respond(Request $request, Closure $next): JsonResponse
    {
        return response()->json([
            'accepted' => false,
            'message' => 'Не удалось отправить заявку. Попробуйте ещё раз.',
        ], 422);
    }
}
