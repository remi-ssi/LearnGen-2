<?php

namespace App\Http\Middleware;

use App\Services\AuthPayloadCipher;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
<<<<<<< HEAD
        return array_merge(parent::share($request), [
            'authCryptoPublicKey' => app(AuthPayloadCipher::class)->publicKey($request),
=======
        $user = $request->user();

        return array_merge(parent::share($request), [
            'authCryptoPublicKey' => app(AuthPayloadCipher::class)->publicKey($request),
            'auth' => [
                'user' => $user ? [
                    'id'         => $user->id,
                    'first_name' => $user->first_name,
                    'last_name'  => $user->last_name,
                    'email'      => $user->email,
                ] : null,
            ],
>>>>>>> learngen-1/feat/updated-session
        ]);
    }
}
