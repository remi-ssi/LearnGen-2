<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OtpService
{
    public const PURPOSE_EMAIL_VERIFICATION = 'email_verification';
    public const PURPOSE_PASSWORD_RESET = 'password_reset';

    public function issue(object $userOrEmail, string $purpose, int $expiresMinutes = 10, int $otpLength = 6, ?int $cooldownSeconds = null): string
    {
        $otp = $this->generateOtp($otpLength);
        $otpHash = hash('sha256', $otp);

        $now = now();

        $userId = null;
        $email = null;

        if ($userOrEmail instanceof User) {
            $userId = $userOrEmail->getKey();
            $email = $userOrEmail->email;
        } else {
            // Expecting email string
            $email = is_string($userOrEmail) ? $userOrEmail : (string) $userOrEmail;
        }

        if ($cooldownSeconds !== null) {
            $record = DB::table('otp_tokens')
                ->where('purpose', $purpose)
                ->where(function ($q) use ($userId, $email) {
                    if ($userId !== null) {
                        $q->where('user_id', $userId);
                    } else {
                        $q->whereNull('user_id')->where('email', $email);
                    }
                })
                ->orderByDesc('created_at')
                ->first();

            if ($record && Carbon::parse($record->sent_at)->gt(now()->subSeconds($cooldownSeconds))) {
                // cooldown not enforced here strictly because the caller may want messaging.
                // Still prevent spamming by not issuing a new one.
                return $otp;
            }
        }

        DB::table('otp_tokens')->updateOrInsert(
            [
                'purpose' => $purpose,
                'user_id' => $userId,
                'email' => $email,
            ],
            [
                'otp_hash' => $otpHash,
                'sent_at' => $now,
                'expires_at' => $now->copy()->addMinutes($expiresMinutes),
                'used_at' => null,
                'updated_at' => $now,
                'created_at' => $now,
            ]
        );

        return $otp;
    }

    public function verify(object $userOrEmail, string $purpose, string $otp, int $otpLength = 6): bool
    {
<<<<<<< HEAD
        if (!preg_match('/^\d{' . $otpLength . '}$/', $otp)) {
=======
        $otp = preg_replace('/\D/', '', $otp) ?? '';

        if (! preg_match('/^\d{'.$otpLength.'}$/', $otp)) {
>>>>>>> learngen-1/feat/updated-session
            return false;
        }

        $userId = null;
        $email = null;

        if ($userOrEmail instanceof User) {
            $userId = $userOrEmail->getKey();
            $email = $userOrEmail->email;
        } else {
            $email = is_string($userOrEmail) ? $userOrEmail : (string) $userOrEmail;
        }

        $record = DB::table('otp_tokens')
            ->where('purpose', $purpose)
            ->where(function ($q) use ($userId, $email) {
                if ($userId !== null) {
                    $q->where('user_id', $userId);
                } else {
                    $q->whereNull('user_id')->where('email', $email);
                }
            })
            ->whereNull('used_at')
            ->orderByDesc('created_at')
            ->first();

        if (! $record) {
            return false;
        }

        if (Carbon::parse($record->expires_at)->isPast()) {
            return false;
        }

        if (! hash_equals((string) $record->otp_hash, hash('sha256', $otp))) {
            return false;
        }

        DB::table('otp_tokens')
            ->where('id', $record->id)
            ->update([
                'used_at' => now(),
                'updated_at' => now(),
            ]);

        return true;
    }

    private function generateOtp(int $length): string
    {
        $otp = '';
        for ($i = 0; $i < $length; $i++) {
            $otp .= (string) random_int(0, 9);
        }

        return $otp;
    }
}

