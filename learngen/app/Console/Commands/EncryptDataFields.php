<?php

namespace App\Console\Commands;

use App\Services\Security\FieldCipher;
use App\Services\Security\FieldEncryptionMigrator;
use Illuminate\Console\Command;

/**
 * Re-encrypts student data with the current DATA_ENCRYPTION_KEY (Chapter 4.2 / 4.6).
 *
 * Run after a key rotation: set the new key as DATA_ENCRYPTION_KEY and the old one as
 * DATA_ENCRYPTION_KEY_PREVIOUS, run this command, then the previous key can be removed.
 * Also encrypts any plaintext values that are still in the database.
 */
class EncryptDataFields extends Command
{
    protected $signature = 'data:encrypt-fields
                            {--dry-run : Count the rows that would change without writing anything}';

    protected $description = 'Encrypt student data fields with the current DATA_ENCRYPTION_KEY';

    public function handle(FieldCipher $cipher, FieldEncryptionMigrator $migrator): int
    {
        if (! $cipher->enabled()) {
            $this->error('DATA_ENCRYPTION_KEY is not set.');

            return self::FAILURE;
        }

        $dryRun = (bool) $this->option('dry-run');
        $changed = $migrator->encrypt(config('data_encryption.fields'), $dryRun);

        $this->table(['Table', $dryRun ? 'Rows that would change' : 'Rows encrypted'], collect($changed)
            ->map(fn (int $count, string $table) => [$table, $count])
            ->values()
            ->all());

        return self::SUCCESS;
    }
}
