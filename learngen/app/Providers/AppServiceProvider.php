<?php

namespace App\Providers;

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
        Vite::prefetch(concurrency: 3);
    }

    protected function configureRateLimiting()
    {
        RateLimiter::for('api', function (Request $request){
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('login', function(Request $request){
            $email = $request->input('email') ?: 'unknown';
            return [
                RateLimiter::perMinute(10)->by($request->ip()),
                RateLimiter::perMinute(5)->by('login-email:' . $email),
            ];
        });

        RateLimiter::for('register', function(Request $request){
            return Limit::perMInute(5)->by($request ->ip());
        });

        RateLimiter::for('verification', function(Request $request){
            return Limit::perMinute(3)->by($request->user()?->id);
        });
    }
}
