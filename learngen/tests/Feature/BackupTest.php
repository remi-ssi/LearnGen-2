<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Backup\BackupChain;
use App\Services\Backup\BackupCipher;
use App\Services\Backup\BackupException;
use App\Services\Backup\BackupManager;
use App\Services\Backup\BackupVerifier;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Chapter 4.2 - encrypted Full/Differential backups (also the 4.5 disaster recovery tests).
 */
class BackupTest extends TestCase
{
    use RefreshDatabase;

    private string $keyA;

    private string $keyB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->keyA = base64_encode(random_bytes(32));
        $this->keyB = base64_encode(random_bytes(32));

        config([
            'backup.key' => $this->keyA,
            'backup.previous_key' => null,
            'backup.disk' => 'backup-test',
            'backup.directory' => 'backups',
        ]);

        Storage::fake('backup-test');
    }

    // ---- Layer 2 envelope ------------------------------------------------------------

    public function test_backup_file_uses_the_lgbk_envelope_and_round_trips(): void
    {
        $cipher = new BackupCipher($this->keyA);
        $id = random_bytes(16);

        $file = $cipher->encrypt('hello backup', $id);
        $header = BackupCipher::header($file);

        $this->assertSame('LGBK', substr($file, 0, 4));
        $this->assertSame(48, BackupCipher::HEADER_LENGTH);
        $this->assertSame(12, strlen($header['iv']));
        $this->assertSame(16, strlen($header['tag']));
        $this->assertSame($id, $header['backup_id']);

        $decrypted = $cipher->decrypt($file);
        $this->assertSame('hello backup', $decrypted['plaintext']);
        $this->assertSame('current', $decrypted['key']);

        // A fresh random IV every time: the same data never encrypts to the same bytes.
        $this->assertNotSame($file, $cipher->encrypt('hello backup', $id));
    }

    public function test_changing_any_byte_of_the_file_is_detected(): void
    {
        $cipher = new BackupCipher($this->keyA);
        $file = $cipher->encrypt(str_repeat('study data ', 50), random_bytes(16));

        // IV, auth tag, Backup ID and ciphertext.
        foreach ([5, 20, 40, 60] as $position) {
            $tampered = $file;
            $tampered[$position] = chr(ord($tampered[$position]) ^ 0x01);

            try {
                $cipher->decrypt($tampered);
                $this->fail("A change at byte {$position} was not detected.");
            } catch (BackupException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function test_backups_made_before_a_key_rotation_still_decrypt_with_the_previous_key(): void
    {
        $file = (new BackupCipher($this->keyA))->encrypt('old backup', random_bytes(16));

        $rotated = new BackupCipher($this->keyB, $this->keyA);
        $decrypted = $rotated->decrypt($file);

        $this->assertSame('old backup', $decrypted['plaintext']);
        $this->assertSame('previous', $decrypted['key']);

        $this->expectException(BackupException::class);
        (new BackupCipher($this->keyB))->decrypt($file);
    }

    public function test_a_key_that_is_not_32_bytes_is_rejected(): void
    {
        $this->expectException(BackupException::class);
        $this->expectExceptionMessage('BACKUP_ENCRYPTION_KEY must be 32 random bytes');

        (new BackupCipher(base64_encode(random_bytes(16))))->encrypt('x', random_bytes(16));
    }

    // ---- Full backups ----------------------------------------------------------------

    public function test_full_backup_is_stored_verified_and_has_no_readable_user_data(): void
    {
        User::factory()->create(['first_name' => 'Marisol', 'last_name' => 'Dimaculangan', 'email' => 'marisol.dimaculangan@example.com']);

        $this->artisan('backup:run', ['--type' => 'full'])
            ->expectsOutputToContain('Integrity check passed')
            ->assertSuccessful();

        $files = Storage::disk('backup-test')->files('backups');
        $this->assertCount(1, $files);
        $this->assertMatchesRegularExpression('/^backups\/backup-full-\d{4}-\d{2}-\d{2}_\d{6}_[0-9a-f]{32}\.lgbk$/', $files[0]);

        $contents = Storage::disk('backup-test')->get($files[0]);
        $this->assertStringStartsWith('LGBK', $contents);
        $this->assertStringNotContainsString('marisol', strtolower($contents));
        $this->assertStringNotContainsString('dimaculangan', strtolower($contents));

        $result = app(BackupVerifier::class)->verify($contents);
        $this->assertSame('full', $result['archive']->type());
        $this->assertArrayHasKey('users', $result['archive']->tables);
        $this->assertArrayNotHasKey('sessions', $result['archive']->tables);
        $this->assertCount(DB::table('users')->count(), $result['archive']->tables['users']['rows']);

        $this->artisan('backup:verify', ['file' => basename($files[0])])->assertSuccessful();
    }

    public function test_verify_command_fails_for_a_tampered_file(): void
    {
        $this->artisan('backup:run', ['--type' => 'full'])->assertSuccessful();

        $contents = Storage::disk('backup-test')->get(Storage::disk('backup-test')->files('backups')[0]);
        $contents[strlen($contents) - 1] = chr(ord($contents[strlen($contents) - 1]) ^ 0xFF);

        $path = tempnam(sys_get_temp_dir(), 'lgbk');
        file_put_contents($path, $contents);

        try {
            $this->artisan('backup:verify', ['file' => $path])
                ->expectsOutputToContain('Integrity check FAILED')
                ->assertFailed();
        } finally {
            @unlink($path);
        }
    }

    // ---- Differential backups --------------------------------------------------------

    public function test_differential_captures_inserts_updates_and_deletes(): void
    {
        $kept = User::factory()->create();
        $edited = User::factory()->create(['first_name' => 'Before']);
        $removed = User::factory()->create();

        $manager = app(BackupManager::class);
        $full = $manager->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));

        DB::table('users')->where('id', $edited->id)->update(['first_name' => 'After']);
        DB::table('users')->where('id', $removed->id)->delete();
        $added = User::factory()->create();

        $diff = $manager->run('diff', CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'));

        $this->assertSame('diff', $diff['type']);
        $this->assertSame($full['name'], $diff['parent']);
        $this->assertLessThan($full['rows'], $diff['rows']);

        $verifier = app(BackupVerifier::class);
        $fullArchive = $verifier->verify($full['contents'])['archive'];
        $diffArchive = $verifier->verify($diff['contents'])['archive'];

        $users = $diffArchive->tables['users'];
        $idPosition = array_search('id', $users['columns'], true);
        $changedIds = array_map(fn (array $row) => $row[$idPosition], $users['rows']);
        sort($changedIds);

        $this->assertSame('diff', $users['mode']);
        $this->assertSame([$edited->id, $added->id], $changedIds);
        $this->assertSame([[$removed->id]], $users['deleted']);
        $this->assertNotContains($kept->id, $changedIds);
        $this->assertSame([], $diffArchive->tables['migrations']['rows']);

        // Full + Differential rebuilds exactly what is in the database now.
        $restored = BackupChain::apply($fullArchive, $diffArchive)['users'];
        $columns = Schema::getColumnListing('users');
        $current = DB::table('users')->orderBy('id')->get()
            ->map(fn ($row) => array_map(fn ($column) => $row->{$column}, $columns))
            ->all();

        usort($restored['rows'], fn ($a, $b) => $a[$idPosition] <=> $b[$idPosition]);

        $this->assertSame($columns, $restored['columns']);
        $this->assertEquals($current, $restored['rows']);
    }

    public function test_a_differential_cannot_be_applied_to_a_different_full_backup(): void
    {
        $manager = app(BackupManager::class);
        $verifier = app(BackupVerifier::class);

        $otherFull = $verifier->verify($manager->run('full', CarbonImmutable::parse('2026-12-12 18:00:00', 'UTC'))['contents'])['archive'];
        $full = $verifier->verify($manager->run('full', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'))['contents'])['archive'];
        $diff = $verifier->verify($manager->run('diff', CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'))['contents'])['archive'];

        $this->assertSame($full->id(), $diff->parentId());

        $this->expectException(BackupException::class);
        BackupChain::apply($otherFull, $diff);
    }

    // ---- Schedule ---------------------------------------------------------------------

    public function test_auto_makes_a_full_backup_on_sunday_philippine_time_and_differentials_otherwise(): void
    {
        $manager = app(BackupManager::class);

        // 18:00 UTC Saturday = 02:00 Sunday in the Philippines.
        $sunday = $manager->run('auto', CarbonImmutable::parse('2026-12-19 18:00:00', 'UTC'));
        $monday = $manager->run('auto', CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'));

        $this->assertSame('full', $sunday['type']);
        $this->assertSame('diff', $monday['type']);
        $this->assertSame($sunday['name'], $monday['parent']);
    }

    public function test_auto_makes_a_full_backup_when_none_exists_but_an_explicit_diff_fails(): void
    {
        $this->artisan('backup:run', ['--type' => 'diff'])
            ->expectsOutputToContain('No Full backup exists yet')
            ->assertFailed();

        $result = app(BackupManager::class)->run('auto', CarbonImmutable::parse('2026-12-16 18:00:00', 'UTC'));

        $this->assertSame('full', $result['type']);
        $this->assertNotEmpty($result['notes']);
    }

    public function test_auto_makes_a_full_backup_when_the_latest_full_is_more_than_a_week_old(): void
    {
        $manager = app(BackupManager::class);
        $manager->run('full', CarbonImmutable::parse('2026-12-01 18:00:00', 'UTC'));

        $result = $manager->run('auto', CarbonImmutable::parse('2026-12-16 18:00:00', 'UTC'));

        $this->assertSame('full', $result['type']);
    }

    // ---- Retention ---------------------------------------------------------------------

    public function test_prune_keeps_60_days_and_every_full_backup_a_kept_differential_needs(): void
    {
        $disk = Storage::disk('backup-test');
        $id = str_repeat('a', 32);

        $files = [
            'backup-full-2026-09-26_180000_'.$id.'.lgbk' => 'delete', // too old, nothing depends on it
            'backup-diff-2026-09-27_180000_'.$id.'.lgbk' => 'delete',
            'backup-full-2026-10-17_180000_'.$id.'.lgbk' => 'keep',   // too old, but the next diff needs it
            'backup-diff-2026-10-24_180000_'.$id.'.lgbk' => 'keep',   // inside 60 days
            'backup-full-2026-12-12_180000_'.$id.'.lgbk' => 'keep',
            'backup-diff-2026-12-14_180000_'.$id.'.lgbk' => 'keep',
        ];

        foreach (array_keys($files) as $name) {
            $disk->put('backups/'.$name, 'x');
        }
        $disk->put('backups/readme.txt', 'not a backup');

        $this->travelTo(CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'));

        $this->artisan('backup:prune', ['--dry-run' => true])->assertSuccessful();
        $this->assertCount(7, $disk->files('backups'));

        $this->artisan('backup:prune')->assertSuccessful();

        foreach ($files as $name => $expected) {
            $expected === 'keep'
                ? $disk->assertExists('backups/'.$name)
                : $disk->assertMissing('backups/'.$name);
        }
        $disk->assertExists('backups/readme.txt');
    }

    public function test_the_newest_full_backup_is_never_pruned(): void
    {
        $disk = Storage::disk('backup-test');
        $name = 'backup-full-2026-01-04_180000_'.str_repeat('b', 32).'.lgbk';
        $disk->put('backups/'.$name, 'x');

        $this->travelTo(CarbonImmutable::parse('2026-12-20 18:00:00', 'UTC'));
        $this->artisan('backup:prune')->assertSuccessful();

        $disk->assertExists('backups/'.$name);
    }
}
