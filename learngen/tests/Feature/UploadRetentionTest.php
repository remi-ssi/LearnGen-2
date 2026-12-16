<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\GeminiService;
use App\Services\Security\FieldCipher;
use App\Services\StudySessionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Mockery;
use Tests\TestCase;

/**
 * Chapter 4.9 - an uploaded file is not kept after its text is extracted, and the
 * generated study content is not written to the application logs.
 */
class UploadRetentionTest extends TestCase
{
    use RefreshDatabase;

    private const NOTES = 'Mitochondria are the powerhouse of the cell.';

    public function test_the_uploaded_file_is_not_kept_after_extraction(): void
    {
        Storage::fake('local');
        Log::spy();
        $user = User::factory()->create();

        $session = ['title' => 'Cells', 'cards' => [['question' => 'What is the powerhouse of the cell?', 'answer' => 'Mitochondria']]];
        $gemini = Mockery::mock(GeminiService::class);
        $gemini->shouldReceive('generateStudySession')->andReturn(['text' => json_encode($session), 'raw' => null]);
        $gemini->shouldReceive('normalizeStudySession')->andReturn($session);
        $this->app->instance(GeminiService::class, $gemini);

        $result = app(StudySessionService::class)->generate(
            ['title' => 'Cells', 'technique' => 'leitner', 'cardCount' => 1, 'availableTime' => 30, 'difficulty' => 'easy'],
            UploadedFile::fake()->createWithContent('notes.txt', self::NOTES),
            $user->id,
        );

        // Nothing from the upload is left on disk.
        $this->assertSame([], Storage::disk('local')->allFiles());

        $material = DB::table('materials')->where('material_id', $result['material_id'])->first();
        $this->assertNull($material->file_path);
        $this->assertSame('txt', $material->file_type);

        // Only the extracted text is kept, and it is encrypted.
        $stored = DB::table('extracted_contents')->where('material_id', $result['material_id'])->value('extracted_text');
        $this->assertTrue(FieldCipher::isEncrypted($stored));
        $this->assertStringContainsString(self::NOTES, app(FieldCipher::class)->decrypt($stored));

        // The AI response is logged by size only, never its content.
        Log::shouldHaveReceived('info')
            ->with('Gemini raw response', Mockery::on(fn (array $context) => ! isset($context['full_text']) && isset($context['length'])));
    }
}
