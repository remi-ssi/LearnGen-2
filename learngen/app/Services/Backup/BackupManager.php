<?php

namespace App\Services\Backup;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * Creates one encrypted backup (Chapter 4.2): dump, compress, encrypt, verify, then store.
 *
 * "auto" makes a Full backup on Sunday (Philippine time) and a Differential on other days.
 * It also falls back to a Full backup when there is no usable Full backup to build on.
 */
final class BackupManager
{
    public function __construct(
        private readonly BackupCipher $cipher,
        private readonly BackupDumper $dumper,
        private readonly BackupStore $store,
        private readonly BackupVerifier $verifier,
    ) {}

    /**
     * @return array{name: string, type: string, parent: string|null, size: int, sha256: string, tables: int, rows: int, contents: string, notes: list<string>}
     */
    public function run(string $type = 'auto', ?CarbonInterface $now = null): array
    {
        if (! in_array($type, ['auto', 'full', 'diff'], true)) {
            throw new BackupException('The backup type must be auto, full or diff.');
        }

        $now = CarbonImmutable::instance($now ?? now())->utc();
        $resolved = $type === 'auto' ? ($this->isFullBackupDay($now) ? 'full' : 'diff') : $type;
        $notes = [];
        $parent = null;
        $parentName = null;

        if ($resolved === 'diff') {
            $latestFull = $this->store->latestFull();
            $maxAge = (int) config('backup.max_full_age_days', 7);

            if ($latestFull === null) {
                if ($type === 'diff') {
                    throw new BackupException('No Full backup exists yet. Run backup:run --type=full first.');
                }
                $resolved = 'full';
                $notes[] = 'No Full backup exists yet, so a Full backup was made instead.';
            } elseif ($type === 'auto' && $latestFull['created_at']->lt($now->subDays($maxAge))) {
                $resolved = 'full';
                $notes[] = "The latest Full backup is older than {$maxAge} days, so a Full backup was made instead.";
            } else {
                try {
                    $parent = $this->verifier->verify($this->store->get($latestFull['name']))['archive'];
                    $parentName = $latestFull['name'];
                } catch (BackupException $e) {
                    if ($type === 'diff') {
                        throw new BackupException("The latest Full backup ({$latestFull['name']}) failed its integrity check: {$e->getMessage()}");
                    }
                    $resolved = 'full';
                    $notes[] = "The latest Full backup ({$latestFull['name']}) failed its integrity check, so a Full backup was made instead.";
                }
            }
        }

        $backupId = random_bytes(BackupCipher::ID_LENGTH);

        $archive = $resolved === 'full'
            ? $this->dumper->full($backupId, $now)
            : $this->dumper->diff($backupId, $now, $parent);

        $file = $this->cipher->encrypt($archive->toPlaintext(), $backupId);

        // Integrity check immediately after creation: nothing unverified is ever stored.
        $check = $this->verifier->verify($file);

        if ($check['archive']->id() !== bin2hex($backupId)) {
            throw new BackupException('The new backup failed its integrity check.');
        }

        $name = BackupStore::fileName($resolved, $now, bin2hex($backupId));
        $this->store->put($name, $file);

        return [
            'name' => $name,
            'type' => $resolved,
            'parent' => $parentName,
            'size' => $check['size'],
            'sha256' => $check['sha256'],
            'tables' => $check['tables'],
            'rows' => $check['rows'],
            'contents' => $file,
            'notes' => $notes,
        ];
    }

    public function isFullBackupDay(CarbonInterface $moment): bool
    {
        return $moment->copy()->setTimezone(config('backup.timezone'))->dayOfWeek === (int) config('backup.full_backup_day');
    }
}
