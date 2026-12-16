<?php

namespace App\Services\Backup;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * Backup retention (Chapter 4.2 and 4.9).
 *
 * Keeps every backup from the last `backup.retention_days` days, plus the Full backup that
 * each kept Differential depends on, plus the newest Full backup no matter how old it is.
 * A Differential's parent is the newest Full backup created before it.
 */
final class BackupPruner
{
    public function __construct(private readonly BackupStore $store) {}

    /**
     * @return array{keep: list<array{name: string, type: string, created_at: CarbonImmutable, id: string}>, delete: list<array{name: string, type: string, created_at: CarbonImmutable, id: string}>}
     */
    public function plan(?CarbonInterface $now = null): array
    {
        $now = CarbonImmutable::instance($now ?? now())->utc();
        $cutoff = $now->subDays((int) config('backup.retention_days', 60));
        $entries = $this->store->all();

        $parentOf = [];
        $latestFull = null;

        foreach ($entries as $entry) {
            if ($entry['type'] === 'full') {
                $latestFull = $entry['name'];
            } else {
                $parentOf[$entry['name']] = $latestFull;
            }
        }

        $keep = [];

        foreach ($entries as $entry) {
            if ($entry['created_at']->gte($cutoff)) {
                $keep[$entry['name']] = true;
            }
        }

        foreach ($parentOf as $diff => $full) {
            if (isset($keep[$diff]) && $full !== null) {
                $keep[$full] = true;
            }
        }

        if ($latestFull !== null) {
            $keep[$latestFull] = true;
        }

        $plan = ['keep' => [], 'delete' => []];

        foreach ($entries as $entry) {
            $plan[isset($keep[$entry['name']]) ? 'keep' : 'delete'][] = $entry;
        }

        return $plan;
    }

    /**
     * @return array{keep: list<array<string, mixed>>, delete: list<array<string, mixed>>}
     */
    public function prune(bool $dryRun = false, ?CarbonInterface $now = null): array
    {
        $plan = $this->plan($now);

        if (! $dryRun) {
            foreach ($plan['delete'] as $entry) {
                $this->store->delete($entry['name']);
            }
        }

        return $plan;
    }
}
