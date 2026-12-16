<?php

use App\Services\Security\FieldCipher;
use App\Services\Security\FieldEncryptionMigrator;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Chapter 4.2, Layer 1: encrypt student data at the field level.
 *
 * Encrypted values are longer than the original text and are not valid JSON, so the
 * flashcard and generation job columns become text first. Existing rows are then
 * encrypted with DATA_ENCRYPTION_KEY. If the key is missing in production this
 * migration fails, the container does not start, and Render keeps the previous deploy.
 */
return new class extends Migration
{
    /** @var array<string, array{0: string, 1: list<string>}> */
    private const FIELDS = [
        'extracted_contents' => ['content_id', ['extracted_text']],
        'pomodoro' => ['session_id', ['session_data']],
        'leitner' => ['session_id', ['session_data']],
        'flashcards' => ['card_id', ['front', 'back']],
        'session_generation_jobs' => ['id', ['topic_description', 'validated_data', 'result_data']],
    ];

    public function up(): void
    {
        Schema::table('flashcards', function (Blueprint $table): void {
            $table->text('front')->change();
            $table->text('back')->change();
        });

        Schema::table('session_generation_jobs', function (Blueprint $table): void {
            $table->text('validated_data')->change();
            $table->text('result_data')->nullable()->change();
        });

        $cipher = app(FieldCipher::class);

        if (! $cipher->enabled()) {
            if (app()->environment('local', 'testing')) {
                return;
            }

            throw new RuntimeException('DATA_ENCRYPTION_KEY must be set before this migration can encrypt student data.');
        }

        app(FieldEncryptionMigrator::class)->encrypt(self::FIELDS);
    }

    public function down(): void
    {
        if (app(FieldCipher::class)->enabled()) {
            app(FieldEncryptionMigrator::class)->decrypt(self::FIELDS);
        }

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE session_generation_jobs ALTER COLUMN validated_data TYPE json USING validated_data::json');
            DB::statement('ALTER TABLE session_generation_jobs ALTER COLUMN result_data TYPE json USING result_data::json');
        }

        Schema::table('flashcards', function (Blueprint $table): void {
            $table->string('front')->change();
            $table->string('back')->change();
        });
    }
};
