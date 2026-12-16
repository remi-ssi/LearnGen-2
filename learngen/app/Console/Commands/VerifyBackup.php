<?php

namespace App\Console\Commands;

use App\Services\Backup\BackupException;
use App\Services\Backup\BackupStore;
use App\Services\Backup\BackupVerifier;
use Illuminate\Console\Command;

/**
 * Decrypts and checks a backup without writing anything to the database (Chapter 4.2 / 4.5).
 */
class VerifyBackup extends Command
{
    protected $signature = 'backup:verify
                            {file : Path to a downloaded .lgbk file, or the name of a file in the backup storage}';

    protected $description = 'Decrypt a backup and check its integrity (no database writes)';

    public function handle(BackupVerifier $verifier, BackupStore $store): int
    {
        $file = (string) $this->argument('file');

        try {
            $contents = is_file($file) ? (string) file_get_contents($file) : $store->get($file);
            $result = $verifier->verify($contents);
        } catch (BackupException $e) {
            $this->error('Integrity check FAILED: '.$e->getMessage());

            return self::FAILURE;
        }

        $archive = $result['archive'];

        $this->table(['Backup', 'Value'], [
            ['File', basename($file)],
            ['Type', $archive->type() === 'full' ? 'Full' : 'Differential'],
            ['Backup ID', $archive->id()],
            ['Based on Full backup ID', $archive->parentId() ?? '-'],
            ['Created (UTC)', $archive->manifest['created_at'] ?? '-'],
            ['Last migration', $archive->manifest['migration'] ?? '-'],
            ['Decrypted with', $result['key'] === 'current' ? 'BACKUP_ENCRYPTION_KEY' : 'BACKUP_ENCRYPTION_KEY_PREVIOUS'],
            ['Tables', $result['tables']],
            ['Rows stored', number_format($result['rows'])],
            ['Size', number_format($result['size']).' bytes'],
            ['SHA-256 of file', $result['sha256']],
        ]);

        $this->info('Integrity check passed: GCM tag, SHA-256 data hash, table structure and row counts.');

        return self::SUCCESS;
    }
}
