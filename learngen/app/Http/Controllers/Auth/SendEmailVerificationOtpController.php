<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\OtpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class SendEmailVerificationOtpController extends Controller
{
    public function store(Request $request, OtpService $otpService): RedirectResponse
    {
        $user = $request->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->intended(route('dashboard', absolute: false));
        }

        $otp = $otpService->issue($user, OtpService::PURPOSE_EMAIL_VERIFICATION);

        Mail::raw("Your LearnGen verification code is: {$otp}", function ($message) use ($user) {
            $message->to($user->email);
            $message->subject('LearnGen verification code');
        });

        return back()->with('status', 'verification-code-sent');
    }
}
