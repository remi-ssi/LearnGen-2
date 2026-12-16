<?php

namespace App\Console\Commands;

use App\Services\Backup\BackupException;
use App\Services\Backup\BackupManager;
use Illuminate\Console\Command;

/**
 * Creates an encrypted Full or Differential backup (Chapter 4.2).
 *
 * Run nightly by .github/workflows/backup.yml, or by hand before risky changes.
 */
class RunBackup extends Command
{
    protected $signature = 'backup:run
                            {--type=auto : auto (Full on Sunday in Philippine time, Differential otherwise), full or diff}
                            {--copy-to= : Also save the encrypted file in this local folder (used for the GitHub Actions artifact)}';

    protected $description = 'Create an encrypted (AES-256-GCM) Full or Differential database backup and verify it';

    public function handle(BackupManager $manager): int
    {
        try {
            $result = $manager->run((string) $this->option('type'));
        } catch (BackupException $e) {
            $this->error('Backup failed: '.$e->getMessage());

            return self::FAILURE;
        }

        foreach ($result['notes'] as $note) {
            $this->warn($note);
        }

        if ($copyTo = $this->option('copy-to')) {
            if (! is_dir($copyTo) && ! mkdir($copyTo, 0700, true) && ! is_dir($copyTo)) {
                $this->error("Could not create the folder {$copyTo}.");

                return self::FAILURE;
            }

            file_put_contents(rtrim($copyTo, '/\\').DIRECTORY_SEPARATOR.$result['name'], $result['contents']);
        }

        $this->table(['Backup', 'Value'], [
            ['File', $result['name']],
            ['Type', $result['type'] === 'full' ? 'Full' : 'Differential'],
            ['Based on Full backup', $result['parent'] ?? '-'],
            ['Size', number_format($result['size']).' bytes'],
            ['Tables', $result['tables']],
            ['Rows stored', number_format($result['rows'])],
            ['SHA-256 of file', $result['sha256']],
            ['Storage', config('backup.disk').':'.config('backup.directory')],
        ]);

        $this->info('Integrity check passed: GCM tag, SHA-256 data hash, table structure and row counts.');

        return self::SUCCESS;
    }
}
