<?php

namespace App\Services\Security;

use RuntimeException;

/**
 * Layer 1 encryption (Chapter 4.2): AES-256-GCM for individual database fields.
 *
 * Stored format: "lgf1:" + base64( [12B IV][16B Auth Tag][Ciphertext] )
 *
 * Values without the "lgf1:" prefix are treated as plaintext written before encryption
 * was introduced, so they can still be read until the encryption migration converts them.
 */
final class FieldCipher
{
    public const PREFIX = 'lgf1:';

    private const CIPHER = 'aes-256-gcm';

    private const IV_LENGTH = 12;

    private const TAG_LENGTH = 16;

    /**
     * @param  bool  $allowPlaintext  Only for local development: store plaintext when no key is set.
     */
    public function __construct(
        private readonly ?string $key,
        private readonly ?string $previousKey = null,
        private readonly bool $allowPlaintext = false,
    ) {}

    public static function fromConfig(): self
    {
        return new self(
            config('data_encryption.key'),
            config('data_encryption.previous_key'),
            app()->environment('local'),
        );
    }

    public function enabled(): bool
    {
        return filled($this->key);
    }

    public static function isEncrypted(mixed $value): bool
    {
        return is_string($value) && str_starts_with($value, self::PREFIX);
    }

    public function encrypt(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (! $this->enabled()) {
            if ($this->allowPlaintext) {
                return $value;
            }

            throw new RuntimeException('DATA_ENCRYPTION_KEY is not set, so student data cannot be stored encrypted.');
        }

        $iv = random_bytes(self::IV_LENGTH);
        $tag = '';

        $ciphertext = openssl_encrypt(
            $value, self::CIPHER, self::parseKey($this->key, 'DATA_ENCRYPTION_KEY'), OPENSSL_RAW_DATA, $iv, $tag, '', self::TAG_LENGTH
        );

        if ($ciphertext === false) {
            throw new RuntimeException('Field encryption failed.');
        }

        return self::PREFIX.base64_encode($iv.$tag.$ciphertext);
    }

    public function decrypt(?string $value): ?string
    {
        if (! self::isEncrypted($value)) {
            return $value;
        }

        return $this->decryptWithKey($value)[0];
    }

    /**
     * @param  array<mixed>  $value
     */
    public function encryptJson(array $value): string
    {
        return (string) $this->encrypt(json_encode($value));
    }

    /**
     * @return array<mixed>
     */
    public function decryptJson(?string $value): array
    {
        $decoded = json_decode((string) $this->decrypt($value), true);

        return is_array($decoded) ? $decoded : [];
    }

    /**
     * The value re-encrypted with the current key, or null when it needs no change
     * (null, or already encrypted with the current key). Used by the migration that
     * encrypts existing rows and after a key rotation.
     */
    public function reencrypt(?string $value): ?string
    {
        if ($value === null || ! $this->enabled()) {
            return null;
        }

        if (! self::isEncrypted($value)) {
            return $this->encrypt($value);
        }

        [$plaintext, $key] = $this->decryptWithKey($value);

        return $key === 'current' ? null : $this->encrypt($plaintext);
    }

    /**
     * @return array{0: string, 1: 'current'|'previous'}
     */
    private function decryptWithKey(string $value): array
    {
        $raw = base64_decode(substr($value, strlen(self::PREFIX)), true);

        if ($raw === false || strlen($raw) < self::IV_LENGTH + self::TAG_LENGTH) {
            throw new RuntimeException('An encrypted field is corrupted.');
        }

        $iv = substr($raw, 0, self::IV_LENGTH);
        $tag = substr($raw, self::IV_LENGTH, self::TAG_LENGTH);
        $ciphertext = substr($raw, self::IV_LENGTH + self::TAG_LENGTH);

        foreach (['current' => $this->key, 'previous' => $this->previousKey] as $label => $rawKey) {
            if (blank($rawKey)) {
                continue;
            }

            $name = $label === 'current' ? 'DATA_ENCRYPTION_KEY' : 'DATA_ENCRYPTION_KEY_PREVIOUS';
            $plaintext = openssl_decrypt($ciphertext, self::CIPHER, self::parseKey($rawKey, $name), OPENSSL_RAW_DATA, $iv, $tag);

            if ($plaintext !== false) {
                return [$plaintext, $label];
            }
        }

        throw new RuntimeException('An encrypted field could not be decrypted: DATA_ENCRYPTION_KEY is missing or wrong, or the value was altered.');
    }

    private static function parseKey(string $value, string $name): string
    {
        $value = trim($value);

        if (str_starts_with($value, 'base64:')) {
            $value = substr($value, 7);
        }

        $key = base64_decode($value, true);

        if ($key === false || strlen($key) !== 32) {
            throw new RuntimeException("{$name} must be 32 random bytes encoded as base64.");
        }

        return $key;
    }
}
