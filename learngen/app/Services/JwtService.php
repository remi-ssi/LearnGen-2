<?php

namespace App\Services;

use Illuminate\Contracts\Auth\Authenticatable;
use RuntimeException;

class JwtService
{
    public function generateFor(Authenticatable $user, int $ttlSeconds): array
    {
        $now = time();
        return [
            'expires_at' => $now + max(60, $ttlSeconds),
        ];
    }

    public function getSecret(): string
    {
        $secret = (string) (config('jwt.secret') ?: config('app.key'));

        if ($secret === '') {
            throw new RuntimeException('JWT secret is not configured.');
        }

        if (str_starts_with($secret, 'base64:')) {
            $decoded = base64_decode(substr($secret, 7), true);

            if ($decoded === false || $decoded === '') {
                throw new RuntimeException('JWT secret is invalid.');
            }

            return $decoded;
        }

        return $secret;
    }
}
