<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\SessionExpiryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**Display the login view.*/
    public function create(): Response
    {
        //render log in page
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'), //reads current session status
        ]);
    }

    /**handle an incoming authentication request.*/
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        // regenerate session and store only the expiry time for session timing
        $request->session()->regenerate();

        $user = $request->user();

        $sessionExpiryTtl = (int) config('session_expiry.ttl', 3600);
        $expiryData = app(SessionExpiryService::class)->generateFor($user, $sessionExpiryTtl);
        $request->session()->put('session.expires_at', $expiryData['expires_at']);

        if (! $user->hasVerifiedEmail()) {
            $user->sendEmailVerificationNotification();

            return redirect()->route('verification.notice')
                ->with('status', 'verification-code-sent');
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**Destroy an authenticated session.*/
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->forget(['session.expires_at']);

        $request->session()->regenerateToken();

        // Ensure redirects go through named routes
        return redirect()->route('login');
    }
}

