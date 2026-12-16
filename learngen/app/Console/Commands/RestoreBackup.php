<?php

namespace App\Console\Commands;

use App\Services\Backup\BackupException;
use App\Services\Backup\BackupRestorer;
use App\Services\Backup\BackupStore;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Restores the database from a Full backup and, optionally, its Differential backup (Chapter 4.5).
 *
 * Runs as a dry run unless --confirm-restore is given. Only available from the command line,
 * and it needs both the database connection and BACKUP_ENCRYPTION_KEY.
 */
class RestoreBackup extends Command
{
    protected $signature = 'backup:restore
                            {--full= : Full backup: a downloaded .lgbk file, or the name of a file in the backup storage}
                            {--diff= : Differential backup made from that Full backup (optional)}
                            {--confirm-restore : Write the backup into the database. Without this, nothing is changed}';

    protected $description = 'Restore the database from an encrypted Full (+ Differential) backup; a dry run unless --confirm-restore is given';

    public function handle(BackupRestorer $restorer, BackupStore $store): int
    {
        $fullOption = (string) $this->option('full');
        $diffOption = $this->option('diff') === null ? null : (string) $this->option('diff');
        $live = (bool) $this->option('confirm-restore');
        $started = microtime(true);

        if ($fullOption === '') {
            $this->error('Pass the Full backup with --full=<file>.');

            return self::FAILURE;
        }

        try {
            $plan = $restorer->plan(
                $this->load($fullOption, $store),
                $diffOption === null ? null : $this->load($diffOption, $store),
            );
        } catch (BackupException $e) {
            $this->error('Restore check FAILED: '.$e->getMessage());

            return self::FAILURE;
        }

        $connection = DB::connection();
        $this->line(sprintf(
            'Target database : %s on %s (%s)',
            $connection->getDatabaseName(),
            $connection->getConfig('host') ?: 'local',
            $connection->getDriverName(),
        ));
        $this->line('Full backup     : '.basename($fullOption).' (ID '.$plan['full']->id().')');
        $this->line('Differential    : '.($plan['diff'] === null ? '-' : basename((string) $diffOption).' (ID '.$plan['diff']->id().')'));

        foreach ($plan['warnings'] as $warning) {
            $this->warn($warning);
        }

        $this->table(
            ['Table', 'Rows now', $live ? 'Rows restored' : 'Rows after restore'],
            array_map(fn (array $row) => [$row['table'], number_format($row['current']), number_format($row['restored'])], $plan['summary']),
        );

        if ($plan['untouched'] !== []) {
            $this->line('Not in the backup, left unchanged: '.implode(', ', $plan['untouched']));
        }

        if (! $live) {
            $this->info(sprintf(
                'Dry run passed in %.1f seconds: the backups decrypt, belong together and match the database. Nothing was changed. Add --confirm-restore to restore.',
                microtime(true) - $started,
            ));

            return self::SUCCESS;
        }

        try {
            $counts = $restorer->restore($plan);
        } catch (BackupException $e) {
            $this->error('Restore FAILED: '.$e->getMessage());

            return self::FAILURE;
        }

        $this->info(sprintf(
            'Restore complete in %.1f seconds: %d tables, %s rows. The encrypted fields need the same DATA_ENCRYPTION_KEY as when the backup was made.',
            microtime(true) - $started,
            count($counts),
            number_format(array_sum($counts)),
        ));

        return self::SUCCESS;
    }

    private function load(string $file, BackupStore $store): string
    {
        if (is_file($file)) {
            $contents = file_get_contents($file);

            if ($contents === false) {
                throw new BackupException("{$file} could not be read.");
            }

            return $contents;
        }

        try {
            return $store->get($file);
        } catch (BackupException $e) {
            throw $e;
        } catch (\Throwable $e) {
            throw new BackupException("{$file} is not a local file and could not be read from the backup storage: ".$e->getMessage(), 0, $e);
        }
    }
}
