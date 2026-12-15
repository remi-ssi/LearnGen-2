<?php

namespace App\Services;

use Illuminate\Http\Request;
use RuntimeException;

class AuthPayloadCipher
{
    private const PRIVATE_KEY_SESSION_KEY = 'auth_payload.private_key';
    private const PUBLIC_KEY_SESSION_KEY = 'auth_payload.public_key';

    private const DEFAULT_PUBLIC_KEY = <<<'PEM'
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA5CrUkq7ZKz3SFlcXCYfg
8pe1aCpH55Rn+i9hOUEaozgH1G4RFc/0B8bmpHZK1JJQNGN8E/D2IR5LYE1wgQHh
qjVHe3QsDbJ7Ghxy/Pm393WFLbVm1AnsxU8ZIDKwkJLinri/UpEHlmfZSNkr9uuX
9GPu/4LDnHMRAcDqHIDUa+ge8eEqDVKzYYbN03yBnyM9HLbnRvtGw2iYbC26pnnm
XUFyvTQ1awGtttwvyVtNvnV9/GMI8IrFSdkC6Zd1QVmhpi537cd4cB+oiQxCZFTS
1qNyBS5OcdN5hyUGOpzwYQg+YDgwE3rY7pK7r4BPQqC5cxKcGWAjbfsu6B5HnxGr
lQIDAQAB
-----END PUBLIC KEY-----
PEM;

    private const DEFAULT_PRIVATE_KEY = <<<'PEM'
-----BEGIN PRIVATE KEY-----
MIIEvwIBADANBgkqhkiG9w0BAQEFAASCBKkwggSlAgEAAoIBAQDkKtSSrtkrPdIW
VxcJh+Dyl7VoKkfnlGf6L2E5QRqjOAfUbhEVz/QHxuakdkrUklA0Y3wT8PYhHktg
TXCBAeGqNUd7dCwNsnsaHHL8+bf3dYUttWbUCezFTxkgMrCQkuKeuL9SkQeWZ9lI
2Sv265f0Y+7/gsOccxEBwOocgNRr6B7x4SoNUrNhhs3TfIGfIz0ctudG+0bDaJhs
LbqmeeZdQXK9NDVrAa223C/JW02+dX38YwjwisVJ2QLpl3VBWaGmLnftx3hwH6iJ
DEJkVNLWo3IFLk5x03mHJQY6nPBhCD5gODATetjukruvgE9CoLlzEpwZYCNt+y7o
HkefEauVAgMBAAECggEAAQrCs0WS4GM1JA6zYELn6JEOFUoCJOSjT+2qvnm5K2R+
QVPqW6vIbqrFdrhuI1YdZO9pfVl92H7uOpXWLR2LDn1424TXVThZF4XMIMDrUbIH
ScMf9vWN3eh8bnkvdTEgw1PdLAucksmGdlI8suohQTlk1iwsvVwXgUOg7E7KbR65
wDwteBVjBqDj92fgmSHdwUjd7b9nexq4qfltXnNzm7mFCINR7JOfczCe3HF5KtYZ
V6HBqQQwIc5BKmwUf4RwjEPR4pSLoC+myBukcRhx/rvv5ePnRf8vWc9MltWy3QQM
fWR2ptBD1mbUkzOc6JCxfWDSCNMGnEnVsDgutR1iEQKBgQD+eO8k94XM0ROKkvza
nkmj2eHc4gczxqKtr1t7XpcVfVeV9aFulZKAnAONkBLxJyBkJ9lsbx4pcilxGpBD
7Xxz2JNWfHw0uD8wqAueiwUOmKOj/XbogtKdnKqDPkGcXb65CYZmSOQDKBU0TBK/
0u2U7dqiUQFDicki/PSWHupRcQKBgQDliXim8ZKlT03bSrS51fLO2bbl/jic0/kH
rLTHJGbEv99UnUQL8O4w8pYQ0D6Y6Tb28fAF2xnBB8BqShP4xRR1BeiM/RQQLXud
yioCRr7nUqfzbnPa0RRIC9mb78eeAQizyid5lSfrRuez4oTSKiqBwnbwjy3qhyHK
rarD/fMqZQKBgQClUkoDWS+69aXdZEsTeLxcz8OV7d5B++1aK0+iobxEAM9zJEZB
grjQBwuj35L+yq2Xg/AUK0iMIpfb3CcXimVNGcn26R8EXSLoaHRMBwM9DVtaweOL
gNp1/P8mDr8vaBPtQMvpDbfceSD1feq8ZrtlAvYEd937U7uxmGcKVIFkcQKBgQCN
reDvCsU9jEm+RcpvuoN48iFWrSg8hQp9ljivguR8JQKws7HAvSIIzHOcRS2eLLVk
j8lbk/W9lA9MjBTvxJXv9YmpHL05jxlyN8reRNSo6/gG5fJU6iDep5HWEpbgDDtW
3jyna02Mh+OUwQjCwIwkM+g+a+InlOlitPdmqmVhkQKBgQDyfn5M/u9MG5gL2Oxq
EBrFlFC7nO15J2TCk/ST8jPCCycgj6orZYJfo1+l559VXgDLu1wOKVgmWF5jLMC4
ihHniKsLKy/U3ZWbm1jrSbpEWRFhCKPu/ZhXlzb2O64/K9IhgiXJwYrhnOwRzRgg
8EOmdoBiN8zAXkAknV4IdD+SPQ==
-----END PRIVATE KEY-----
PEM;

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
            'private' => $this->normalizePem(config('services.auth_payload.private_key')),
            'public' => $this->normalizePem(config('services.auth_payload.public_key')),
        ];
    }

    private function normalizePem(mixed $key): string
    {
        $normalized = trim((string) $key);

        if (
            strlen($normalized) >= 2
            && (($normalized[0] === '"' && str_ends_with($normalized, '"'))
                || ($normalized[0] === "'" && str_ends_with($normalized, "'")))
        ) {
            $normalized = substr($normalized, 1, -1);
        }

        return trim(str_replace(["\r\n", '\r\n', '\n'], "\n", $normalized));
    }

    private function ensureKeyPair(Request $request): void
    { //check if keys are stored in session
        $sessionPrivate = (string) $request->session()->get(self::PRIVATE_KEY_SESSION_KEY, '');
        $sessionPublic = (string) $request->session()->get(self::PUBLIC_KEY_SESSION_KEY, '');

        $normalizedPrivate = $this->normalizePem($sessionPrivate);
        $normalizedPublic = $this->normalizePem($sessionPublic);

        if ($normalizedPrivate !== '' && $normalizedPublic !== '') {
            if ($normalizedPrivate !== $sessionPrivate || $normalizedPublic !== $sessionPublic) {
                $request->session()->put([
                    self::PRIVATE_KEY_SESSION_KEY => $normalizedPrivate,
                    self::PUBLIC_KEY_SESSION_KEY => $normalizedPublic,
                ]);
            }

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