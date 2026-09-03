<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
<<<<<<< HEAD
use App\Services\OtpService;
=======
use App\Mail\OtpMail;
use App\Services\OtpService;
use Illuminate\Support\Facades\Mail;
>>>>>>> learngen-1/feat/updated-session

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller

{
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    public function store(Request $request, OtpService $otpService): RedirectResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
        ]);

        $email = (string) $request->email;

        // Issue OTP by email (user may or may not exist; avoid leaking).
        $otp = $otpService->issue($email, OtpService::PURPOSE_PASSWORD_RESET);

        // Try to find user to send mail; if not found, still redirect with generic status.
        $user = \App\Models\User::where('email', $email)->first();

        if ($user) {
<<<<<<< HEAD
            \Illuminate\Support\Facades\Mail::raw(
                "Your LearnGen password reset code is: {$otp}",
                function ($message) use ($user) {
                    $message->to($user->email);
                    $message->subject('LearnGen password reset code');
                }
            );
=======
            Mail::to($user->email)->send(new OtpMail(
                otp: $otp,
                purpose: OtpService::PURPOSE_PASSWORD_RESET,
                recipientName: $user->first_name,
            ));
>>>>>>> learngen-1/feat/updated-session
        }

        return redirect()->route('password.reset.otp', ['email' => urlencode($email)]);
    }
}

