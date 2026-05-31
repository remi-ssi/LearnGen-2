<?php

namespace App\Http\Middleware;

use App\Services\AuthPayloadCipher;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DecryptAuthPayload
{
    public function __construct(private readonly AuthPayloadCipher $cipher)
    {
    }

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->filled('encrypted_payload')) {
            $request->merge($this->cipher->decrypt($request, (string) $request->input('encrypted_payload')));
            $request->request->remove('encrypted_payload');
        }

        return $next($request);
    }
}