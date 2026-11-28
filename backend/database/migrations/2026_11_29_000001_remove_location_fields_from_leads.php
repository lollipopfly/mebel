<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('leads')
            ->whereNotNull('locality')
            ->orWhereNotNull('district')
            ->orderBy('id')
            ->eachById(function ($lead): void {
                $details = array_filter([
                    filled($lead->locality) ? 'Населённый пункт: '.trim((string) $lead->locality) : null,
                    filled($lead->district) ? 'Район: '.trim((string) $lead->district) : null,
                ]);
                $message = trim((string) ($lead->message ?? ''));

                DB::table('leads')->where('id', $lead->id)->update([
                    'message' => trim(implode("\n", array_filter([$message, ...$details]))),
                ]);
            });

        Schema::table('leads', function (Blueprint $table): void {
            $table->dropColumn(['locality', 'district']);
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table): void {
            $table->string('locality')->nullable();
            $table->string('district')->nullable();
        });
    }
};
