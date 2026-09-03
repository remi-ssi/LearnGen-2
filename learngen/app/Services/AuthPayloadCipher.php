<?php

namespace App\Services;

use Illuminate\Http\Request;
use RuntimeException;

class AuthPayloadCipher
{
    private const PRIVATE_KEY_SESSION_KEY = 'auth_payload.private_key';
    private const PUBLIC_KEY_SESSION_KEY = 'auth_payload.public_key';

    public function publicKey(Request $request): string
    {
        $this->ensureKeyPair($request); //ensure keys exists

        return (string) $request->session()->get(self::PUBLIC_KEY_SESSION_KEY); //return public key
    }

    public function decrypt(Request $request, string $encryptedPayload): array
    {
        $this->ensureKeyPair($request);

        //load private key from session
        $privateKey = openssl_pkey_get_private((string) $request->session()->get(self::PRIVATE_KEY_SESSION_KEY));

        //stop if loading fails
        if ($privateKey === false) {
            throw new RuntimeException('Unable to load the auth payload private key.');
        }
        //decode base64 string from FE
        //convert into PHP array
        $payload = json_decode(base64_decode($encryptedPayload, true) ?: '', true, 512, JSON_THROW_ON_ERROR);

        //validate all required components
        foreach (['key', 'iv', 'ciphertext', 'tag'] as $field) {
            if (! isset($payload[$field]) || ! is_string($payload[$field])) {
                throw new RuntimeException('Invalid encrypted auth payload.');
            }
        }

        //convert back to base64
        $encryptedKey = base64_decode($payload['key'], true);
        $iv = base64_decode($payload['iv'], true);
        $ciphertext = base64_decode($payload['ciphertext'], true);
        $tag = base64_decode($payload['tag'], true);

        if ($encryptedKey === false || $iv === false || $ciphertext === false || $tag === false) {
            throw new RuntimeException('Invalid encrypted auth payload.');
        }

        //use private key to decrypt
        $aesKey = null;

        //decrypts the private key
        if (! openssl_private_decrypt($encryptedKey, $aesKey, $privateKey, OPENSSL_PKCS1_OAEP_PADDING)) {
            throw new RuntimeException('Unable to decrypt the auth payload key.');
        }

        //decrypt the actualtext payload using the AES-256-GCM symmetric key
        $plaintext = openssl_decrypt($ciphertext, 'aes-256-gcm', $aesKey, OPENSSL_RAW_DATA, $iv, $tag);

        if ($plaintext === false) {
            throw new RuntimeException('Unable to decrypt the auth payload.');
        }


        $data = json_decode($plaintext, true, 512, JSON_THROW_ON_ERROR);

        if (! is_array($data)) {
            throw new RuntimeException('Invalid decrypted auth payload.');
        }

        return $data;
    }

    public function encrypt(string $publicKeyPem, array $payload): string
    {   
        //load public key
        $publicKey = openssl_pkey_get_public($publicKeyPem);

        if ($publicKey === false) {
            throw new RuntimeException('Unable to load the auth payload public key.');
        }

        //generate random aeskey and IV
        $aesKey = random_bytes(32);
        $iv = random_bytes(12);
        $plaintext = json_encode($payload, JSON_THROW_ON_ERROR);

        //encrypt payload 
        $ciphertext = openssl_encrypt($plaintext, 'aes-256-gcm', $aesKey, OPENSSL_RAW_DATA, $iv, $tag);

        if ($ciphertext === false) {
            throw new RuntimeException('Unable to encrypt the auth payload.');
        }

        // encrypt  the AES key with the private RSA from the session
        if (! openssl_public_encrypt($aesKey, $encryptedKey, $publicKey, OPENSSL_PKCS1_OAEP_PADDING)) {
            throw new RuntimeException('Unable to encrypt the auth payload key.');
        }

       // return base64 json string
        return base64_encode(json_encode([
            'key' => base64_encode($encryptedKey),
            'iv' => base64_encode($iv),
            'ciphertext' => base64_encode($ciphertext),
            'tag' => base64_encode($tag),
        ], JSON_THROW_ON_ERROR));
    }

    public function generateKeyPair(): array
    {
        return [
            'private' => (string) config('services.auth_payload.private_key'),
            'public' => (string) config('services.auth_payload.public_key'),
        ];
    }

    private function ensureKeyPair(Request $request): void
    { //check if keys are stored in session
        if ($request->session()->has(self::PRIVATE_KEY_SESSION_KEY) && $request->session()->has(self::PUBLIC_KEY_SESSION_KEY)) {
            return;
        }

        $pair = $this->generateKeyPair();
        //generate and store key if none
        $request->session()->put([
            self::PRIVATE_KEY_SESSION_KEY => $pair['private'],
            self::PUBLIC_KEY_SESSION_KEY => $pair['public'],
        ]);
    }
}