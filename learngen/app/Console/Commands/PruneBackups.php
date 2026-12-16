<?php

namespace App\Console\Commands;

use App\Services\Backup\BackupPruner;
use Illuminate\Console\Command;

/**
 * Removes backups past the retention period (Chapter 4.2 / 4.9), never deleting a Full
 * backup that a kept Differential still depends on.
 */
class PruneBackups extends Command
{
    protected $signature = 'backup:prune
                            {--dry-run : List what would be removed without deleting anything}';

    protected $description = 'Delete encrypted backups older than the retention period';

    public function handle(BackupPruner $pruner): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $plan = $pruner->prune($dryRun);

        $rows = [];
        foreach (['keep' => 'Kept', 'delete' => $dryRun ? 'Would delete' : 'Deleted'] as $group => $label) {
            foreach ($plan[$group] as $entry) {
                $rows[] = [$entry['name'], $label];
            }
        }

        $this->table(['Backup', 'Result'], $rows);
        $this->info(($dryRun ? '[DRY RUN] ' : '').count($plan['keep']).' kept, '.count($plan['delete']).($dryRun ? ' would be deleted.' : ' deleted.'));

        return self::SUCCESS;
    }
}
