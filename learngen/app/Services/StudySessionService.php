<?php
namespace App\Services;

use App\Services\DocumentTextExtractor;
use App\Services\GeminiService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
<<<<<<< HEAD
=======
use Illuminate\Support\Facades\Log;
>>>>>>> learngen-1/feat/updated-session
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

<<<<<<< HEAD
=======
    \Log::info('Session generation started', [
        'technique' => $validated['technique'] ?? 'unknown',
        'userId'    => $userId,
    ]);

>>>>>>> learngen-1/feat/updated-session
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

<<<<<<< HEAD
=======
        // Log what Gemini returned so we can diagnose empty phases
        \Log::info('Gemini raw response', [
            'full_text' => $result['text'] ?? '',
        ]);
        \Log::info('Normalized sessionData keys', [
            'keys'         => array_keys($sessionData),
            'phases_count' => count($sessionData['phases'] ?? []),
            'sessions_count' => count($sessionData['sessions'] ?? []),
        ]);

        // Validate AI output BEFORE touching the database.
        // If the content is missing, abort — no rows will be written.
        if ($validated['technique'] === 'pomodoro') {
            $phases = $sessionData['phases'] ?? $sessionData['sessions'] ?? [];
            if (empty($phases)) {
                throw new \RuntimeException(
                    'The AI could not generate a valid Pomodoro session plan. Please try again.'
                );
            }
        } elseif ($validated['technique'] === 'leitner') {
            $cards = $sessionData['cards'] ?? $sessionData['flashcards'] ?? [];
            if (empty($cards)) {
                throw new \RuntimeException(
                    'The AI could not generate any flashcards. Please try again.'
                );
            }
        }

>>>>>>> learngen-1/feat/updated-session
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

<<<<<<< HEAD
=======
    public function generateFromTopic(array $validated, int $userId)
    {
        \Log::info('Session generation from topic started', [
            'technique' => $validated['technique'] ?? 'unknown',
            'userId'    => $userId,
        ]);

        try {
            $result = $this->geminiService->generateStudySession([
                ...$validated,
                'extractedText' => '',
            ]);

            $sessionData = $this->geminiService->normalizeStudySession([
                ...$validated,
                'extractedText' => '',
            ], $result['text']);

            // Ensure sessionData is always an array
            if (is_string($sessionData)) {
                $sessionData = json_decode($sessionData, true) ?? [];
            }

            // Log what Gemini returned so we can diagnose empty phases
            \Log::info('Gemini raw response', [
                'full_text' => $result['text'] ?? '',
            ]);
            \Log::info('Normalized sessionData keys', [
                'keys'         => array_keys($sessionData),
                'phases_count' => count($sessionData['phases'] ?? []),
                'sessions_count' => count($sessionData['sessions'] ?? []),
            ]);

            // Validate AI output BEFORE touching the database.
            // If the content is missing, abort — no rows will be written.
            if ($validated['technique'] === 'pomodoro') {
                $phases = $sessionData['phases'] ?? $sessionData['sessions'] ?? [];
                if (empty($phases)) {
                    throw new \RuntimeException(
                        'The AI could not generate a valid Pomodoro session plan. Please try again.'
                    );
                }
            } elseif ($validated['technique'] === 'leitner') {
                $cards = $sessionData['cards'] ?? $sessionData['flashcards'] ?? [];
                if (empty($cards)) {
                    throw new \RuntimeException(
                        'The AI could not generate any flashcards. Please try again.'
                    );
                }
            }

            return DB::transaction(function () use ($userId, $validated, $sessionData, $result) {
                
                $materialId = DB::table('materials')->insertGetId([
                    'user_id'     => $userId,
                    'title'       => $validated['topic'] ?? $validated['title'],
                    'file_type'   => 'none',
                    'file_path'   => null,
                    'uploaded_at' => now(),
                ], 'material_id');

                DB::table('extracted_contents')->insert([
                    'material_id'    => $materialId,
                    'extracted_text' => "Topic: " . ($validated['topic'] ?? '') . "\nDescription: " . ($validated['topic_description'] ?? ''),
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
                    DB::table('pomodoro')->insert([
                        'session_id'     => $studySessionId,
                        'work_interval'  => $this->resolvePomodoroWorkInterval($sessionData),
                        'break_interval' => $this->resolvePomodoroBreakInterval($sessionData),
                        'cycles'         => $this->resolvePomodoroCycles($sessionData),
                        'duration'       => $this->resolvePomodoroDuration($sessionData),
                        'session_data'   => json_encode($sessionData),
                    ]);
                } else {
                    DB::table('leitner')->insert([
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
                    'extractedText' => '',
                ];
            });

        } catch (\Throwable $e) {
            \Log::error('Session Generation (Topic) Failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            throw $e;
        }
    }

>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD
        'sample_keys' => $flashcards[0] ? array_keys($flashcards[0]) : null
=======
        'sample_keys' => isset($flashcards[0]) ? array_keys($flashcards[0]) : null
>>>>>>> learngen-1/feat/updated-session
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