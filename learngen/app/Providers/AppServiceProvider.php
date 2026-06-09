<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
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

        if (! app()->environment('local')) {
            URL::forceScheme('https');
        }

        Vite::prefetch(concurrency: 3);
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
