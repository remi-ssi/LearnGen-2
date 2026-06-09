<?php
namespace App\Services;

use App\Services\DocumentTextExtractor;
use App\Services\GeminiService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;


class StudySessionService 
{
    protected DocumentTextExtractor $extractor;
    protected GeminiService $geminiService;

    public function __construct(DocumentTextExtractor $extractor, GeminiService $geminiService)
    {
        $this->extractor = $extractor;
        $this->geminiService = $geminiService;
    }

    public function generate(array $validated, UploadedFile $file, int $userId)
{
    $storedPath = null;

    try {
        $storedPath = $this->storeMaterialFile($file, $userId);
        $extractedText = $this->extractor->extract($file);

        $result = $this->geminiService->generateStudySession([
            ...$validated,
            'extractedText' => $extractedText,
        ]);

        $sessionData = $this->geminiService->normalizeStudySession([
            ...$validated,
            'extractedText' => $extractedText,
        ], $result['text']);

        // Ensure sessionData is always an array
        if (is_string($sessionData)) {
            $sessionData = json_decode($sessionData, true) ?? [];
        }

        return DB::transaction(function () use ($userId, $validated, $storedPath, $extractedText, $sessionData, $result) {
            
            $materialId = DB::table('materials')->insertGetId([
                'user_id'     => $userId,
                'title'       => $validated['title'],
                'file_type'   => strtolower((string) pathinfo($storedPath, PATHINFO_EXTENSION)),
                'file_path'   => $storedPath,
                'uploaded_at' => now(),
            ], 'material_id');

            DB::table('extracted_contents')->insert([
                'material_id'    => $materialId,
                'extracted_text' => $extractedText,
                'created_at'     => now(),
            ]);

            $studySessionId = DB::table('study_sessions')->insertGetId([
                'material_id'  => $materialId,
                'user_id'      => $userId,
                'session_type' => $validated['technique'],
                'status'       => 'pending',
                'created_at'   => now(),
            ], 'session_id');

            if ($validated['technique'] === 'pomodoro') {
                DB::table('pomodoro')->insert([           // singular as per your DB
                    'session_id'     => $studySessionId,
                    'work_interval'  => $this->resolvePomodoroWorkInterval($sessionData),
                    'break_interval' => $this->resolvePomodoroBreakInterval($sessionData),
                    'cycles'         => $this->resolvePomodoroCycles($sessionData),
                    'duration'       => $this->resolvePomodoroDuration($sessionData),
                    'session_data'   => json_encode($sessionData),
                ]);
            } else {
                DB::table('leitner')->insert([            // singular
                    'session_id'   => $studySessionId,
                    'deck_name'    => $sessionData['title'] ?? $validated['title'] ?? 'Untitled Deck',
                    'session_data' => json_encode($sessionData),
                ]);

                $this->createLeitnerTasks($studySessionId, $materialId, $sessionData);
            }

            return [
                'material_id'   => $materialId,
                'session_id'    => $studySessionId,
                'session'       => $sessionData,
                'prompt'        => $result['text'] ?? null,
                'raw'           => $result['raw'] ?? null,
                'extractedText' => $extractedText,
            ];
        });

    } catch (\Throwable $e) {
        if ($storedPath) {
            Storage::disk('local')->delete($storedPath);
        }

        \Log::error('Session Generation Failed', [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);

        throw $e;
    }
}   

    protected function storeMaterialFile(UploadedFile $file, int $userId): string
    {
        $extension = strtolower($file->getClientOriginalExtension());
        $fileName = Str::uuid() . '.' . $extension;
        $directory = "materials/{$userId}";

        return $file->storeAs($directory, $fileName, 'local');
    }

    protected function createLeitnerTasks(int $sessionId, int $materialId, $sessionData): void
{
    if (is_string($sessionData)) {
        $sessionData = json_decode($sessionData, true) ?? [];
    }

    if (!is_array($sessionData)) {
        return;
    }

    $flashcards = $sessionData['cards'] ?? $sessionData['flashcards'] ?? [];

    \Log::info('createLeitnerTasks - Cards found', [
        'count' => count($flashcards),
        'sample_keys' => isset($flashcards[0]) ? array_keys($flashcards[0]) : null
    ]);

    if (empty($flashcards)) {
        \Log::warning('No cards found in normalized sessionData');
        return;
    }

    $orderNo = 1;
    foreach ($flashcards as $card) {
        $front = trim($card['question'] ?? $card['front'] ?? '');
        $back  = trim($card['answer']   ?? $card['back']  ?? '');

        if (empty($front) || empty($back)) {
            continue;
        }

        $cardId = DB::table('flashcards')->insertGetId([
            'material_id' => $materialId,
            'front'       => $front,
            'back'        => $back,
            'created_at'  => now(),
        ], 'card_id');

        DB::table('leitner_tasks')->insert([
            'session_id'   => $sessionId,
            'flashcard_id' => $cardId,
            'box_level'    => 1,
            'result'       => null,
            'order_no'     => $orderNo++,
            'reviewed_at'  => null,
        ]);
    }
}
    protected function resolvePomodoroWorkInterval(?array $session): int
    {
        $taskPhases = array_values(array_filter($session['phases'] ?? [], static function ($phase): bool {
            return (string) ($phase['type'] ?? 'task') === 'task';
        }));

        return max(1, (int) ($taskPhases[0]['duration'] ?? 25));
    }

    protected function resolvePomodoroBreakInterval(?array $session): int
    {
        $breakPhases = array_values(array_filter($session['phases'] ?? [], static function ($phase): bool {
            return (string) ($phase['type'] ?? '') === 'break';
        }));

        return max(1, (int) ($breakPhases[0]['duration'] ?? 5));
    }

    protected function resolvePomodoroCycles(?array $session): int
    {
        $taskPhases = array_values(array_filter($session['phases'] ?? [], static function ($phase): bool {
            return (string) ($phase['type'] ?? 'task') === 'task';
        }));

        return max(1, count($taskPhases));
    }

    protected function resolvePomodoroDuration(?array $session): int
    {
        $duration = (int) ($session['totalDuration'] ?? 0);

        if ($duration > 0) {
            return $duration;
        }

        return array_reduce($session['phases'] ?? [], static function (int $carry, array $phase): int {
            return $carry + max(1, (int) ($phase['duration'] ?? 0));
        }, 0);
    }
}
?>