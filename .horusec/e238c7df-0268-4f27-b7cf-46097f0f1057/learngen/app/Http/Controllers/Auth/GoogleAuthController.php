<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\SessionExpiryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\User as SocialiteUser;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        try {
            /** @var RedirectResponse $response */
            $response = Socialite::driver('google')->redirect();

            return $response;
        } catch (Throwable $exception) {
            Log::error('Google sign-in could not start.', [
                'exception' => $exception,
            ]);

            return redirect()->route('login')
                ->withErrors(['email' => 'Google sign-in is not available right now.']);
        }
    }

    public function callback(Request $request): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->stateless()->user();
        } catch (Throwable $exception) {
            Log::error('Google sign-in callback failed.', [
                'exception' => $exception,
            ]);

            return redirect()->route('login')
                ->withErrors(['email' => 'Google sign-in failed. Please try again.']);
        }

        $email = $googleUser->getEmail();

        if (empty($email)) {
            return redirect()->route('login')
                ->withErrors(['email' => 'Google account did not return an email address.']);
        }

        $user = User::where('email', $email)->first();

        if (! $user) {
            [$firstName, $lastName] = $this->resolveNames($googleUser);

            $user = User::create([
                'first_name' => $firstName,
                'middle_name' => null,
                'last_name' => $lastName,
                'email' => $email,
                'email_verified_at' => now(),
                'password' => Hash::make(Str::random(40)),
            ]);
        } elseif ($user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        $user->unlockExpiredLoginLockout();

        if ($user->isLoginLocked()) {
            return redirect()->route('login')
                ->withErrors([
                    'email' => trans('auth.locked', [
                        'minutes' => (int) config('auth.lockout_minutes', 15),
                    ]),
                ]);
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        // store only the expiry time for session timing
        $sessionExpiryTtl = (int) config('session_expiry.ttl', 3600);
        $expiryData = app(SessionExpiryService::class)->generateFor($user, $sessionExpiryTtl);
        $request->session()->put('session.expires_at', $expiryData['expires_at']);

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function resolveNames(SocialiteUser $googleUser): array
    {
        $rawUser = is_array($googleUser->user) ? $googleUser->user : [];

        $firstName = trim((string) ($rawUser['given_name'] ?? ''));
        $lastName = trim((string) ($rawUser['family_name'] ?? ''));

        if ($firstName === '' && $lastName === '') {
            $fullName = trim((string) $googleUser->getName());

            if ($fullName !== '') {
                $nameParts = preg_split('/\s+/', $fullName) ?: [];
                $firstName = (string) ($nameParts[0] ?? '');
                $lastName = count($nameParts) > 1
                    ? (string) $nameParts[count($nameParts) - 1]
                    : '';
            }
        }

        $firstName = $firstName !== '' ? $firstName : 'Google';
        $lastName = $lastName !== '' ? $lastName : 'User';

        return [$firstName, $lastName];
    }
}