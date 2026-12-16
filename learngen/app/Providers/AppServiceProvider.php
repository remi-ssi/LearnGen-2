<?php

namespace App\Providers;

use App\Mail\Transport\BrevoApiTransport;
use App\Services\Backup\BackupCipher;
use App\Services\Security\FieldCipher;
use App\Services\EmailVerificationTokenService;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Backup keys are read from config each time, so a rotated key is picked up immediately.
        $this->app->bind(BackupCipher::class, fn (): BackupCipher => BackupCipher::fromConfig());
        $this->app->bind(FieldCipher::class, fn (): FieldCipher => FieldCipher::fromConfig());
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->RateLimiting();
        $this->configureVerifyEmailNotification();
        $this->registerBrevoMailTransport();

        if (! app()->environment('local')) {
            URL::forceScheme('https');
        }

        Vite::prefetch(concurrency: 3);
    }

    protected function registerBrevoMailTransport(): void
    {
        Mail::extend('brevo', function (array $config = []): BrevoApiTransport {
            return new BrevoApiTransport(
                apiKey: (string) ($config['key'] ?? config('services.brevo.key', '')),
            );
        });
    }

    protected function configureVerifyEmailNotification(): void
    {
        VerifyEmail::createUrlUsing(function (object $notifiable): string {
            $token = app(EmailVerificationTokenService::class)->issue($notifiable);

            return URL::temporarySignedRoute(
                'verification.verify',
                now()->addMinutes(config('auth.verification.expire', 60)),
                [
                    'id' => $notifiable->getKey(),
                    'token' => $token,
                ]
            );
        });

        VerifyEmail::toMailUsing(function (object $notifiable, string $url): MailMessage {
            return (new MailMessage)
                ->subject('Verify Your LearnGen Email')
                ->greeting('Hello!')
                ->line('Please click the button below to verify your email address.')
                ->action('Verify Email Address', $url)
                ->line('If you did not create an account, no further action is required.');
        });
    }

    protected function RateLimiting(): void
    {
        RateLimiter::for('api', function (Request $request){
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('login', function(Request $request){
            $limits = [Limit::perMinute(10)->by('login-ip:' . $request->ip())];

            // Only add the per-email limit when an email is present. Without this
            // check, every request without an email would share one "unknown" bucket.
            $email = strtolower(trim((string) $request->input('email')));
            if ($email !== '') {
                $limits[] = Limit::perMinute(5)->by('login-email:' . $email);
            }

            return $limits;
        });

        RateLimiter::for('register', function(Request $request){
            return Limit::perMinute(5)->by('register:' . $request->ip());
        });

        RateLimiter::for('verification', function(Request $request){
            return Limit::perMinute(6)->by((string) ($request->user()?->id ?: $request->ip()));
        });

        // Forgot-password and OTP password reset: stops OTP guessing and email flooding.
        RateLimiter::for('password-reset', function (Request $request) {
            return Limit::perMinute(5)->by('password-reset:' . $request->ip());
        });

        // AI generation: protects the Gemini API quota from one user sending many requests.
        RateLimiter::for('generation', function (Request $request) {
            $key = 'generation:' . ($request->user()?->id ?: $request->ip());

            return [
                Limit::perMinute(5)->by($key)->response(fn () => response()->json([
                    'message' => 'You are generating sessions too quickly. Please wait a minute and try again.',
                ], 429)),
                Limit::perHour(30)->by($key . ':hour')->response(fn () => response()->json([
                    'message' => 'You have reached the hourly generation limit. Please try again later.',
                ], 429)),
            ];
        });
    }
}
