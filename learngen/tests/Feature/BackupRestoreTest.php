<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Backup\BackupManager;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Chapter 4.5 - restoring the database from an encrypted Full (+ Differential) backup.
 */
class BackupRestoreTest extends TestCase
{
    use RefreshDatabase;

    private const RESTORED_TABLES = ['users', 'materials', 'study_sessions', 'flashcards'];

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'backup.key' => base64_encode(random_bytes(32)),
            'backup.previous_key' => null,
            'backup.disk' => 'backup-test',
            'backup.directory' => 'backups',
        ]);

        Storage::fake('backup-test');
    }

    public function test_dry_run_checks_the_backup_but_changes_nothing(): void
    {
        $user = $this->seedStudent('Before');
        $full = app(BackupManager::class)->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));

        DB::table('users')->where('id', $user)->update(['first_name' => 'Changed after the backup']);
        $before = $this->snapshot();

        $this->artisan('backup:restore', ['--full' => $full['name']])
            ->expectsOutputToContain('Dry run passed')
            ->assertSuccessful();

        $this->assertSame($before, $this->snapshot());
    }

    public function test_full_and_differential_restore_brings_back_the_exact_data(): void
    {
        $manager = app(BackupManager::class);

        $kept = $this->seedStudent('Kept');
        $edited = $this->seedStudent('Before');
        $removed = $this->seedStudent('Removed');
        $full = $manager->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));

        DB::table('users')->where('id', $edited)->update(['first_name' => 'After']);
        DB::table('users')->where('id', $removed)->delete();
        $this->seedStudent('Added');
        $diff = $manager->run('diff', CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'));

        $expected = $this->snapshot();

        // The disaster: data deleted and changed after the last backup.
        DB::table('users')->where('id', $kept)->delete();
        DB::table('flashcards')->update(['front' => 'damaged']);
        $this->seedStudent('Created after the backup');
        $this->assertNotSame($expected, $this->snapshot());

        $this->artisan('backup:restore', ['--full' => $full['name'], '--diff' => $diff['name'], '--confirm-restore' => true])
            ->expectsOutputToContain('Restore complete')
            ->assertSuccessful();

        $this->assertSame($expected, $this->snapshot());

        // New rows get fresh IDs instead of colliding with restored ones.
        $next = $this->seedStudent('New after restore');
        $this->assertGreaterThan(DB::table('users')->where('id', '!=', $next)->max('id'), $next);
    }

    public function test_restore_from_a_downloaded_file_path(): void
    {
        $this->seedStudent('Downloaded');
        $full = app(BackupManager::class)->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));
        $expected = $this->snapshot();

        // Like a brand-new database: empty tables and ID counters starting again at 1.
        DB::table('users')->delete();
        foreach (['users' => 'id', 'materials' => 'material_id', 'study_sessions' => 'session_id', 'flashcards' => 'card_id'] as $table => $column) {
            DB::statement("select setval(pg_get_serial_sequence('{$table}', '{$column}'), 1, false)");
        }

        $path = tempnam(sys_get_temp_dir(), 'lgbk');
        file_put_contents($path, $full['contents']);

        try {
            $this->artisan('backup:restore', ['--full' => $path, '--confirm-restore' => true])->assertSuccessful();
        } finally {
            @unlink($path);
        }

        $this->assertSame($expected, $this->snapshot());

        // New rows get IDs after the restored ones instead of colliding with them.
        $this->seedStudent('New after restore');
        $this->assertSame(count($expected['users']) + 1, DB::table('users')->count());
    }

    public function test_a_differential_from_another_full_backup_is_refused(): void
    {
        $manager = app(BackupManager::class);
        $this->seedStudent('Someone');

        $otherFull = $manager->run('full', CarbonImmutable::parse('2026-12-12 18:00:00', 'UTC'));
        $manager->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));
        $diff = $manager->run('diff', CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'));
        $before = $this->snapshot();

        $this->artisan('backup:restore', ['--full' => $otherFull['name'], '--diff' => $diff['name'], '--confirm-restore' => true])
            ->expectsOutputToContain('was not made from this Full backup')
            ->assertFailed();

        $this->assertSame($before, $this->snapshot());
    }

    public function test_a_database_with_different_columns_is_refused(): void
    {
        $this->seedStudent('Someone');
        $full = app(BackupManager::class)->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));

        Schema::table('flashcards', fn ($table) => $table->string('hint')->nullable());
        $before = $this->snapshot();

        $this->artisan('backup:restore', ['--full' => $full['name'], '--confirm-restore' => true])
            ->expectsOutputToContain('Table flashcards has different columns')
            ->assertFailed();

        $this->assertSame($before, $this->snapshot());
    }

    public function test_a_tampered_backup_is_refused(): void
    {
        $this->seedStudent('Someone');
        $full = app(BackupManager::class)->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));

        $contents = $full['contents'];
        $contents[100] = chr(ord($contents[100]) ^ 0xFF);
        Storage::disk('backup-test')->put('backups/'.$full['name'], $contents);

        $this->artisan('backup:restore', ['--full' => $full['name'], '--confirm-restore' => true])
            ->expectsOutputToContain('Restore check FAILED')
            ->assertFailed();
    }

    public function test_the_migrations_table_is_not_overwritten(): void
    {
        $this->seedStudent('Someone');
        $full = app(BackupManager::class)->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));

        $migrations = DB::table('migrations')->orderBy('id')->get()->all();

        $this->artisan('backup:restore', ['--full' => $full['name'], '--confirm-restore' => true])->assertSuccessful();

        $this->assertEquals($migrations, DB::table('migrations')->orderBy('id')->get()->all());
    }

    /**
     * A student with a material, a study session and a flashcard, so the restore has to
     * follow the foreign keys between tables.
     */
    private function seedStudent(string $firstName): int
    {
        $userId = User::factory()->create(['first_name' => $firstName])->id;

        $materialId = DB::table('materials')->insertGetId([
            'user_id' => $userId,
            'title' => "{$firstName}'s notes",
            'file_type' => 'txt',
            'file_path' => '',
        ], 'material_id');

        DB::table('study_sessions')->insert([
            'material_id' => $materialId,
            'user_id' => $userId,
            'session_type' => 'leitner',
        ]);

        DB::table('flashcards')->insert([
            'material_id' => $materialId,
            'front' => "Question for {$firstName}",
            'back' => 'Answer',
        ]);

        return $userId;
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    private function snapshot(): array
    {
        $snapshot = [];

        foreach (self::RESTORED_TABLES as $table) {
            $key = $table === 'users' ? 'id' : ($table === 'materials' ? 'material_id' : ($table === 'study_sessions' ? 'session_id' : 'card_id'));
            $snapshot[$table] = DB::table($table)->orderBy($key)->get()->map(fn ($row) => (array) $row)->all();
        }

        return $snapshot;
    }
}
