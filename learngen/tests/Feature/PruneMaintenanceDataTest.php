<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class PruneMaintenanceDataTest extends TestCase
{
    use RefreshDatabase;

    private function seedOldAndFreshRows(): void
    {
        $oldUser = User::factory()->create();
        $freshUser = User::factory()->create();
        $now = now();

        // OTP codes: one expired two days ago, one still valid.
        DB::table('otp_tokens')->insert([
            ['purpose' => 'password_reset', 'email' => 'old@gmail.com', 'otp_hash' => str_repeat('a', 64),
             'sent_at' => $now->copy()->subDays(2), 'expires_at' => $now->copy()->subDays(2),
             'created_at' => $now, 'updated_at' => $now],
            ['purpose' => 'password_reset', 'email' => 'new@gmail.com', 'otp_hash' => str_repeat('b', 64),
             'sent_at' => $now, 'expires_at' => $now->copy()->addMinutes(10),
             'created_at' => $now, 'updated_at' => $now],
        ]);

        // Email verification tokens: one expired, one still valid.
        DB::table('email_verification_tokens')->insert([
            ['user_id' => $oldUser->id, 'token_hash' => str_repeat('c', 64),
             'sent_at' => $now->copy()->subDays(3), 'expires_at' => $now->copy()->subDays(3),
             'created_at' => $now, 'updated_at' => $now],
            ['user_id' => $freshUser->id, 'token_hash' => str_repeat('d', 64),
             'sent_at' => $now, 'expires_at' => $now->copy()->addHour(),
             'created_at' => $now, 'updated_at' => $now],
        ]);

        // Login sessions: one inactive for two days, one active now.
        DB::table('sessions')->insert([
            ['id' => 'old-session', 'payload' => '', 'last_activity' => $now->copy()->subDays(2)->getTimestamp()],
            ['id' => 'new-session', 'payload' => '', 'last_activity' => $now->getTimestamp()],
        ]);

        // Generation jobs: old completed (remove), old processing (keep), new completed (keep).
        DB::table('session_generation_jobs')->insert([
            ['id' => (string) Str::uuid(), 'user_id' => $oldUser->id, 'status' => 'completed',
             'validated_data' => '{}', 'created_at' => $now->copy()->subDays(10)],
            ['id' => (string) Str::uuid(), 'user_id' => $oldUser->id, 'status' => 'processing',
             'validated_data' => '{}', 'created_at' => $now->copy()->subDays(10)],
            ['id' => (string) Str::uuid(), 'user_id' => $freshUser->id, 'status' => 'completed',
             'validated_data' => '{}', 'created_at' => $now],
        ]);

        // Failed jobs: one from 40 days ago, one from today.
        DB::table('failed_jobs')->insert([
            ['uuid' => (string) Str::uuid(), 'connection' => 'database', 'queue' => 'default',
             'payload' => '{}', 'exception' => 'old', 'failed_at' => $now->copy()->subDays(40)],
            ['uuid' => (string) Str::uuid(), 'connection' => 'database', 'queue' => 'default',
             'payload' => '{}', 'exception' => 'new', 'failed_at' => $now],
        ]);

        // Cache: one expired entry, one still valid.
        DB::table('cache')->insert([
            ['key' => 'old-key', 'value' => 'x', 'expiration' => $now->copy()->subHour()->getTimestamp()],
            ['key' => 'new-key', 'value' => 'x', 'expiration' => $now->copy()->addHour()->getTimestamp()],
        ]);
    }

    public function test_prune_removes_only_old_data(): void
    {
        $this->seedOldAndFreshRows();

        $this->artisan('maintenance:prune')
            ->expectsOutputToContain('Total removed: 6')
            ->assertSuccessful();

        $this->assertDatabaseCount('otp_tokens', 1);
        $this->assertDatabaseHas('otp_tokens', ['email' => 'new@gmail.com']);
        $this->assertDatabaseCount('email_verification_tokens', 1);
        $this->assertDatabaseHas('sessions', ['id' => 'new-session']);
        $this->assertDatabaseMissing('sessions', ['id' => 'old-session']);
        $this->assertDatabaseCount('session_generation_jobs', 2);
        $this->assertDatabaseHas('session_generation_jobs', ['status' => 'processing']);
        $this->assertDatabaseHas('failed_jobs', ['exception' => 'new']);
        $this->assertDatabaseCount('failed_jobs', 1);
        $this->assertDatabaseHas('cache', ['key' => 'new-key']);
        $this->assertDatabaseCount('cache', 1);
    }

    public function test_dry_run_deletes_nothing(): void
    {
        $this->seedOldAndFreshRows();

        $this->artisan('maintenance:prune', ['--dry-run' => true])
            ->expectsOutputToContain('Total that would be removed: 6')
            ->assertSuccessful();

        $this->assertDatabaseCount('otp_tokens', 2);
        $this->assertDatabaseCount('sessions', 2);
        $this->assertDatabaseCount('session_generation_jobs', 3);
        $this->assertDatabaseCount('failed_jobs', 2);
        $this->assertDatabaseCount('cache', 2);
    }
}
