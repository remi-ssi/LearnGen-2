<?php

namespace App\Providers;

use App\Mail\Transport\BrevoApiTransport;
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
        //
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
            $email = $request->input('email') ?: 'unknown';
            return [
                Limit::perMinute(10)->by($request->ip()),
                Limit::perMinute(5)->by('login-email:' . strtolower((string) $email)),
            ];
        });

        RateLimiter::for('register', function(Request $request){
            return Limit::perMinute(5)->by($request->ip());
        });

        RateLimiter::for('verification', function(Request $request){
            return Limit::perMinute(6)->by((string) ($request->user()?->id ?: $request->ip()));
        });
    }
}
