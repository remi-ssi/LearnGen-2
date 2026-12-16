<?php

namespace Tests\Feature;

use App\Jobs\GenerateStudySession;
use App\Models\User;
use App\Services\Backup\BackupManager;
use App\Services\Backup\BackupVerifier;
use App\Services\GeminiService;
use App\Services\Security\FieldCipher;
use App\Services\StudySessionService;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Mockery;
use RuntimeException;
use Tests\TestCase;

/**
 * Chapter 4.2, Layer 1 - field-level AES-256-GCM encryption of student data.
 */
class FieldEncryptionTest extends TestCase
{
    use RefreshDatabase;

    private const NOTE = 'Chlorophyll absorbs red and blue light during photosynthesis.';

    private function cipher(): FieldCipher
    {
        return app(FieldCipher::class);
    }

    // ---- The cipher ------------------------------------------------------------------

    public function test_values_are_encrypted_with_a_random_iv_and_read_back(): void
    {
        $cipher = $this->cipher();

        $first = $cipher->encrypt(self::NOTE);
        $second = $cipher->encrypt(self::NOTE);

        $this->assertStringStartsWith(FieldCipher::PREFIX, $first);
        $this->assertStringNotContainsString('Chlorophyll', $first);
        $this->assertNotSame($first, $second);
        $this->assertSame(self::NOTE, $cipher->decrypt($first));
        $this->assertNull($cipher->encrypt(null));
        $this->assertSame(['a' => 1], $cipher->decryptJson($cipher->encryptJson(['a' => 1])));
    }

    public function test_an_altered_value_is_rejected(): void
    {
        $encrypted = $this->cipher()->encrypt(self::NOTE);
        $raw = base64_decode(substr($encrypted, strlen(FieldCipher::PREFIX)));
        $raw[30] = chr(ord($raw[30]) ^ 0x01);

        $this->expectException(RuntimeException::class);
        $this->cipher()->decrypt(FieldCipher::PREFIX.base64_encode($raw));
    }

    public function test_plaintext_written_before_encryption_is_still_readable(): void
    {
        $this->assertSame('old plaintext', $this->cipher()->decrypt('old plaintext'));
        $this->assertSame(['title' => 'Old'], $this->cipher()->decryptJson('{"title":"Old"}'));
    }

    public function test_previous_key_still_decrypts_and_reencrypt_moves_values_to_the_new_key(): void
    {
        $old = base64_encode(random_bytes(32));
        $new = base64_encode(random_bytes(32));

        $encryptedWithOld = (new FieldCipher($old))->encrypt(self::NOTE);
        $rotated = new FieldCipher($new, $old);

        $this->assertSame(self::NOTE, $rotated->decrypt($encryptedWithOld));

        $moved = $rotated->reencrypt($encryptedWithOld);
        $this->assertSame(self::NOTE, (new FieldCipher($new))->decrypt($moved));
        $this->assertNull($rotated->reencrypt($moved), 'A value already under the current key needs no change.');
    }

    public function test_without_a_key_production_refuses_to_store_plaintext(): void
    {
        $this->assertSame('dev', (new FieldCipher(null, null, allowPlaintext: true))->encrypt('dev'));

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('DATA_ENCRYPTION_KEY is not set');
        (new FieldCipher(null))->encrypt('secret');
    }

    // ---- Where the app writes ----------------------------------------------------------

    public function test_a_generated_leitner_session_is_stored_encrypted(): void
    {
        $user = User::factory()->create();
        $this->fakeGemini([
            'title' => 'Photosynthesis',
            'cards' => [
                ['question' => 'What does chlorophyll absorb?', 'answer' => 'Red and blue light'],
                ['question' => 'Where does photosynthesis happen?', 'answer' => 'In the chloroplast'],
            ],
        ]);

        $result = app(StudySessionService::class)->generateFromTopic([
            'title' => 'Photosynthesis',
            'technique' => 'leitner',
            'topic' => 'Photosynthesis',
            'topic_description' => self::NOTE,
            'cardCount' => 2,
            'availableTime' => 30,
            'difficulty' => 'easy',
        ], $user->id);

        $extracted = DB::table('extracted_contents')->where('material_id', $result['material_id'])->value('extracted_text');
        $sessionData = DB::table('leitner')->where('session_id', $result['session_id'])->value('session_data');
        $card = DB::table('flashcards')->where('material_id', $result['material_id'])->orderBy('card_id')->first();

        foreach ([$extracted, $sessionData, $card->front, $card->back] as $stored) {
            $this->assertTrue(FieldCipher::isEncrypted($stored));
            $this->assertStringNotContainsString('chlorophyll', strtolower($stored));
        }

        $this->assertStringContainsString(self::NOTE, $this->cipher()->decrypt($extracted));
        $this->assertSame('Photosynthesis', $this->cipher()->decryptJson($sessionData)['title']);
        $this->assertSame('What does chlorophyll absorb?', $this->cipher()->decrypt($card->front));
        $this->assertSame('Red and blue light', $this->cipher()->decrypt($card->back));
    }

    public function test_a_generation_request_stores_its_inputs_encrypted_and_encrypts_the_queued_job(): void
    {
        Queue::fake();
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/session/generate', [
            'title' => 'Photosynthesis',
            'availableTime' => 30,
            'difficulty' => 'easy',
            'technique' => 'leitner',
            'cardCount' => 5,
            'input_mode' => 'topic',
            'topic' => 'Photosynthesis',
            'topic_description' => self::NOTE,
        ])->assertStatus(202);

        $job = DB::table('session_generation_jobs')->first();

        $this->assertTrue(FieldCipher::isEncrypted($job->topic_description));
        $this->assertTrue(FieldCipher::isEncrypted($job->validated_data));
        $this->assertSame(self::NOTE, $this->cipher()->decrypt($job->topic_description));
        $this->assertSame(self::NOTE, $this->cipher()->decryptJson($job->validated_data)['topic_description']);

        Queue::assertPushed(GenerateStudySession::class);
        $this->assertInstanceOf(ShouldBeEncrypted::class, new GenerateStudySession('id', [], null, 1, 'topic'));
    }

    // ---- Where the app reads -----------------------------------------------------------

    public function test_encrypted_and_older_plaintext_sessions_both_open_and_progress_is_saved_encrypted(): void
    {
        $this->withoutVite(); // CI runs the backend tests without building the frontend assets.
        $user = User::factory()->create();
        $encrypted = $this->leitnerSession($user, $this->cipher()->encryptJson(['title' => 'Encrypted deck', 'cards' => [['id' => 1, 'box' => 1]]]));
        $plaintext = $this->leitnerSession($user, json_encode(['title' => 'Old plaintext deck', 'cards' => []]));

        $this->actingAs($user)->get(route('sessions.leitner.show', ['session' => $encrypted]))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('sessionPlan.title', 'Encrypted deck'));

        $this->actingAs($user)->get(route('sessions.leitner.show', ['session' => $plaintext]))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('sessionPlan.title', 'Old plaintext deck'));

        $this->actingAs($user)->postJson("/session/{$plaintext}/leitner/progress", [
            'cards' => [['id' => 1, 'box' => 3]],
            'reviewTurn' => 2,
        ])->assertOk();

        $stored = DB::table('leitner')->where('session_id', $plaintext)->value('session_data');
        $this->assertTrue(FieldCipher::isEncrypted($stored));
        $this->assertSame('Old plaintext deck', $this->cipher()->decryptJson($stored)['title']);
        $this->assertSame(3, $this->cipher()->decryptJson($stored)['cards'][0]['box']);

        $this->actingAs($user)->get(route('library'))->assertOk();
        $this->actingAs($user)->get(route('dashboard'))->assertOk();
    }

    // ---- Existing rows and key rotation ------------------------------------------------

    public function test_encrypt_fields_command_encrypts_plaintext_rows_and_is_safe_to_repeat(): void
    {
        $user = User::factory()->create();
        $session = $this->leitnerSession($user, json_encode(['title' => 'Plain']));
        $materialId = DB::table('study_sessions')->where('session_id', $session)->value('material_id');
        DB::table('extracted_contents')->insert(['material_id' => $materialId, 'extracted_text' => self::NOTE, 'created_at' => now()]);

        $this->artisan('data:encrypt-fields', ['--dry-run' => true])->assertSuccessful();
        $this->assertSame(self::NOTE, DB::table('extracted_contents')->value('extracted_text'));

        $this->artisan('data:encrypt-fields')->assertSuccessful();

        $text = DB::table('extracted_contents')->value('extracted_text');
        $this->assertTrue(FieldCipher::isEncrypted($text));
        $this->assertSame(self::NOTE, $this->cipher()->decrypt($text));
        $this->assertSame('Plain', $this->cipher()->decryptJson(DB::table('leitner')->value('session_data'))['title']);

        $this->artisan('data:encrypt-fields')->assertSuccessful();
        $this->assertSame($text, DB::table('extracted_contents')->value('extracted_text'), 'Already-encrypted values are left alone.');
    }

    // ---- Both layers together ----------------------------------------------------------

    public function test_student_notes_stay_encrypted_inside_a_decrypted_backup(): void
    {
        config(['backup.key' => base64_encode(random_bytes(32)), 'backup.disk' => 'backup-test']);
        Storage::fake('backup-test');

        $user = User::factory()->create();
        $session = $this->leitnerSession($user, $this->cipher()->encryptJson(['title' => 'Deck']));
        $materialId = DB::table('study_sessions')->where('session_id', $session)->value('material_id');
        DB::table('extracted_contents')->insert([
            'material_id' => $materialId,
            'extracted_text' => $this->cipher()->encrypt(self::NOTE),
            'created_at' => now(),
        ]);

        $backup = app(BackupManager::class)->run('full');
        $archive = app(BackupVerifier::class)->verify($backup['contents'])['archive'];

        // Layer 2 removed: the archive is readable, but the notes inside are still Layer 1 ciphertext.
        $table = $archive->tables['extracted_contents'];
        $stored = $table['rows'][0][array_search('extracted_text', $table['columns'], true)];

        $this->assertTrue(FieldCipher::isEncrypted($stored));
        $this->assertStringNotContainsString('Chlorophyll', json_encode($archive->tables));
    }

    // ---- Helpers ------------------------------------------------------------------------

    private function leitnerSession(User $user, string $sessionData): int
    {
        $materialId = DB::table('materials')->insertGetId([
            'user_id' => $user->id, 'title' => 'Biology', 'file_type' => 'none', 'file_path' => 'none', 'uploaded_at' => now(),
        ], 'material_id');

        $sessionId = DB::table('study_sessions')->insertGetId([
            'material_id' => $materialId, 'user_id' => $user->id, 'session_type' => 'leitner', 'status' => 'pending', 'created_at' => now(),
        ], 'session_id');

        DB::table('leitner')->insert(['session_id' => $sessionId, 'deck_name' => 'Deck', 'session_data' => $sessionData]);

        return $sessionId;
    }

    /**
     * @param  array<string, mixed>  $session
     */
    private function fakeGemini(array $session): void
    {
        $gemini = Mockery::mock(GeminiService::class);
        $gemini->shouldReceive('generateStudySession')->andReturn(['text' => json_encode($session), 'raw' => null]);
        $gemini->shouldReceive('normalizeStudySession')->andReturn($session);

        $this->app->instance(GeminiService::class, $gemini);
    }
}
