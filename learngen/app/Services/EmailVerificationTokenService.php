<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EmailVerificationTokenService
{
    public function issue(User $user, ?int $expiresMinutes = null): string
    {
        $now = now();
        $token = Str::random(64);

        DB::table('email_verification_tokens')->updateOrInsert(
            ['user_id' => $user->getKey()],
            [
                'token_hash' => hash('sha256', $token),
                'sent_at' => $now,
                'expires_at' => $now->copy()->addMinutes($expiresMinutes ?? config('auth.verification.expire', 60)),
                'used_at' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]
        );

        return $token;
    }

    public function canResend(User $user, ?int $cooldownSeconds = null): bool
    {
        $record = DB::table('email_verification_tokens')
            ->where('user_id', $user->getKey())
            ->first();

        if (! $record) {
            return true;
        }

        $cooldown = $cooldownSeconds ?? config('auth.verification.cooldown', 60);

        return Carbon::parse($record->sent_at)->lte(now()->subSeconds($cooldown));
    }

    public function verify(User $user, string $token): bool
    {
        $record = DB::table('email_verification_tokens')
            ->where('user_id', $user->getKey())
            ->whereNull('used_at')
            ->first();

        if (! $record) {
            return false;
        }

        if (Carbon::parse($record->expires_at)->isPast()) {
            return false;
        }

        if (! hash_equals((string) $record->token_hash, hash('sha256', $token))) {
            return false;
        }

        DB::table('email_verification_tokens')
            ->where('id', $record->id)
            ->update([
                'used_at' => now(),
                'updated_at' => now(),
            ]);

        return true;
    }
}