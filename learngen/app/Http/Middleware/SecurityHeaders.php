<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    private const DEV_SCRIPT_ORIGINS = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ];

    private const DEV_CONNECT_ORIGINS = [
        'ws://localhost:5173',
        'ws://127.0.0.1:5173',
    ];

    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        $scriptSrc = ["'self'", "'unsafe-inline'"];
        $scriptSrcElem = ["'self'", "'unsafe-inline'"];
        $styleSrc = ["'self'", "'unsafe-inline'", 'https://fonts.bunny.net'];
        $connectSrc = ["'self'"];

        if (app()->environment('local')) {
            $scriptSrc[] = "'unsafe-eval'";
            $scriptSrcElem[] = "'unsafe-eval'";

            $scriptSrc = array_merge($scriptSrc, self::DEV_SCRIPT_ORIGINS);
            $scriptSrcElem = array_merge($scriptSrcElem, self::DEV_SCRIPT_ORIGINS);

            $styleSrc = array_merge($styleSrc, self::DEV_SCRIPT_ORIGINS);

            $connectSrc = array_merge($connectSrc, self::DEV_CONNECT_ORIGINS);
        }

        $response->headers->set(
            'Content-Security-Policy',
            implode('; ', [
                "default-src 'self'",
                "base-uri 'self'",
                "frame-ancestors 'none'",
                "object-src 'none'",
                "form-action 'self'",
                "img-src 'self' data: https://laravel.com",
                'style-src ' . implode(' ', $styleSrc),
                "font-src 'self' data: https://fonts.bunny.net",
                'script-src ' . implode(' ', $scriptSrc),
                'script-src-elem ' . implode(' ', $scriptSrcElem),
                'connect-src ' . implode(' ', $connectSrc),
            ])
        );

        return $response;
    }
}