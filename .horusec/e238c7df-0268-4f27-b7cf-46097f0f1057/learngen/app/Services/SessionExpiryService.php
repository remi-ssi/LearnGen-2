<?php

namespace App\Services;

use Illuminate\Contracts\Auth\Authenticatable;

class SessionExpiryService
{
    public function generateFor(Authenticatable $user, int $ttlSeconds): array
    {
        $now = time();

        return [
            'expires_at' => $now + max(60, $ttlSeconds),
        ];
    }
}