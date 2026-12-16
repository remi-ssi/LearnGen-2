<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Daily cleanup of data LearnGen no longer needs (Chapter 4.1 and 4.9).
 *
 * Run by the scheduled GitHub Actions workflow (.github/workflows/maintenance.yml),
 * because Render's free plan has no cron jobs.
 */
class PruneMaintenanceData extends Command
{
    protected $signature = 'maintenance:prune
                            {--dry-run : Count what would be removed without deleting anything}';

    protected $description = 'Remove expired tokens, old sessions, finished generation jobs, old failed jobs and expired cache entries';

    /** Finished AI generation jobs are kept this many days. */
    public const GENERATION_JOB_DAYS = 7;

    /** Failed queue jobs are kept this many days for review. */
    public const FAILED_JOB_DAYS = 30;

    /** Used or expired tokens are kept this many hours before removal. */
    public const TOKEN_GRACE_HOURS = 24;

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $now = now();
        $tokenCutoff = $now->copy()->subHours(self::TOKEN_GRACE_HOURS);
        $sessionCutoff = $now->copy()->subMinutes((int) config('session.lifetime', 120))->getTimestamp();

        $tasks = [
            'Expired or used OTP codes' => fn () => DB::table('otp_tokens')
                ->where(fn ($q) => $q->where('expires_at', '<', $tokenCutoff)
                    ->orWhere('used_at', '<', $tokenCutoff)),

            'Expired or used email verification tokens' => fn () => DB::table('email_verification_tokens')
                ->where(fn ($q) => $q->where('expires_at', '<', $tokenCutoff)
                    ->orWhere('used_at', '<', $tokenCutoff)),

            'Inactive login sessions' => fn () => DB::table('sessions')
                ->where('last_activity', '<', $sessionCutoff),

            'Finished AI generation jobs (older than '.self::GENERATION_JOB_DAYS.' days)' => fn () => DB::table('session_generation_jobs')
                ->whereIn('status', ['completed', 'failed', 'cancelled'])
                ->where('created_at', '<', $now->copy()->subDays(self::GENERATION_JOB_DAYS)),

            'Failed queue jobs (older than '.self::FAILED_JOB_DAYS.' days)' => fn () => DB::table('failed_jobs')
                ->where('failed_at', '<', $now->copy()->subDays(self::FAILED_JOB_DAYS)),

            'Expired cache entries' => fn () => DB::table('cache')
                ->where('expiration', '<', $now->getTimestamp()),
        ];

        $this->info(($dryRun ? '[DRY RUN] ' : '').'LearnGen maintenance cleanup - '.$now->toDateTimeString().' UTC');

        $rows = [];
        $total = 0;

        foreach ($tasks as $label => $query) {
            $count = $dryRun ? $query()->count() : $query()->delete();
            $rows[] = [$label, $count];
            $total += $count;
        }

        $this->table(['Data', $dryRun ? 'Would remove' : 'Removed'], $rows);
        $this->info(($dryRun ? 'Total that would be removed: ' : 'Total removed: ').$total);

        return self::SUCCESS;
    }
}
