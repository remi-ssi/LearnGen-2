<?php

namespace App\Services\Backup;

/**
 * Layer 2 backup encryption (Chapter 4.2): one AES-256-GCM binary envelope per backup.
 *
 *   [4B "LGBK"][12B IV][16B Auth Tag][16B Backup ID][Ciphertext]
 *
 * The magic bytes and the Backup ID are authenticated as additional data, so changing any
 * byte of the file, header included, makes decryption fail.
 */
final class BackupCipher
{
    public const MAGIC = 'LGBK';

    public const IV_LENGTH = 12;

    public const TAG_LENGTH = 16;

    public const ID_LENGTH = 16;

    public const HEADER_LENGTH = 4 + self::IV_LENGTH + self::TAG_LENGTH + self::ID_LENGTH;

    private const CIPHER = 'aes-256-gcm';

    public function __construct(
        private readonly ?string $key,
        private readonly ?string $previousKey = null,
    ) {}

    public static function fromConfig(): self
    {
        return new self(config('backup.key'), config('backup.previous_key'));
    }

    /**
     * Encrypt a backup with the current key.
     */
    public function encrypt(string $plaintext, string $backupId): string
    {
        if (strlen($backupId) !== self::ID_LENGTH) {
            throw new BackupException('A backup ID must be exactly 16 bytes.');
        }

        if (blank($this->key)) {
            throw new BackupException('BACKUP_ENCRYPTION_KEY is not set.');
        }

        $key = self::parseKey($this->key, 'BACKUP_ENCRYPTION_KEY');
        $iv = random_bytes(self::IV_LENGTH);
        $tag = '';

        $ciphertext = openssl_encrypt(
            $plaintext, self::CIPHER, $key, OPENSSL_RAW_DATA, $iv, $tag, self::aad($backupId), self::TAG_LENGTH
        );

        if ($ciphertext === false || strlen($tag) !== self::TAG_LENGTH) {
            throw new BackupException('Backup encryption failed.');
        }

        return self::MAGIC.$iv.$tag.$backupId.$ciphertext;
    }

    /**
     * Decrypt a backup with the current key, or the previous key after a rotation.
     *
     * @return array{plaintext: string, backup_id: string, key: 'current'|'previous'}
     */
    public function decrypt(string $file): array
    {
        $header = self::header($file);
        $ciphertext = substr($file, self::HEADER_LENGTH);

        $keys = array_filter(
            ['current' => $this->key, 'previous' => $this->previousKey],
            fn (?string $key) => filled($key),
        );

        if ($keys === []) {
            throw new BackupException('BACKUP_ENCRYPTION_KEY is not set.');
        }

        foreach ($keys as $label => $rawKey) {
            $key = self::parseKey($rawKey, $label === 'current' ? 'BACKUP_ENCRYPTION_KEY' : 'BACKUP_ENCRYPTION_KEY_PREVIOUS');

            $plaintext = openssl_decrypt(
                $ciphertext, self::CIPHER, $key, OPENSSL_RAW_DATA, $header['iv'], $header['tag'], self::aad($header['backup_id'])
            );

            if ($plaintext !== false) {
                return ['plaintext' => $plaintext, 'backup_id' => $header['backup_id'], 'key' => $label];
            }
        }

        throw new BackupException(
            'The GCM authentication tag did not match: the file was altered, or it was not encrypted with a known backup key.'
        );
    }

    /**
     * Read the envelope header without decrypting.
     *
     * @return array{magic: string, iv: string, tag: string, backup_id: string}
     */
    public static function header(string $file): array
    {
        if (strlen($file) < self::HEADER_LENGTH || ! str_starts_with($file, self::MAGIC)) {
            throw new BackupException('This is not a LearnGen backup file (the "LGBK" header is missing).');
        }

        return [
            'magic' => self::MAGIC,
            'iv' => substr($file, 4, self::IV_LENGTH),
            'tag' => substr($file, 4 + self::IV_LENGTH, self::TAG_LENGTH),
            'backup_id' => substr($file, 4 + self::IV_LENGTH + self::TAG_LENGTH, self::ID_LENGTH),
        ];
    }

    private static function aad(string $backupId): string
    {
        return self::MAGIC.$backupId;
    }

    private static function parseKey(string $value, string $name): string
    {
        $value = trim($value);

        if (str_starts_with($value, 'base64:')) {
            $value = substr($value, 7);
        }

        $key = base64_decode($value, true);

        if ($key === false || strlen($key) !== 32) {
            throw new BackupException("{$name} must be 32 random bytes encoded as base64.");
        }

        return $key;
    }
}
