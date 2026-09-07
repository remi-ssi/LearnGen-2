<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\OtpService;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class VerifyEmailOtpController extends Controller
{
    public function store(Request $request, OtpService $otpService): RedirectResponse
    {
        $request->merge([
            'otp' => preg_replace('/\D/', '', (string) $request->input('otp', '')),
        ]);

        $request->validate([
            'otp' => ['required', 'digits:6'],
        ]);

        /** @var \App\Models\User $user */
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->intended(route('dashboard', absolute: false));
        }

        $ok = $otpService->verify(
            $user,
            OtpService::PURPOSE_EMAIL_VERIFICATION,
            (string) $request->otp
        );

        if (! $ok) {
            throw ValidationException::withMessages([
                'otp' => ['Invalid or expired code.'],
            ]);
        }

        if ($user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }
}

