<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckSessionExpiry
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()) {
            $expiresAt = $request->session()->get('session.expires_at');

            if ($expiresAt && time() >= $expiresAt) {
                auth()->logout();
                $request->session()->flush();

                return redirect()->route('login')
                    ->with('message', 'Your session has expired. Please log in again.');
            }
        }

        return $next($request);
    }
}