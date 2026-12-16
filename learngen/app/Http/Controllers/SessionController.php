<?php

namespace App\Http\Controllers;

use App\Jobs\GenerateStudySession;
use App\Services\Security\FieldCipher;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SessionController extends Controller
{
    // Layer 1: session content and generation inputs are stored encrypted (Chapter 4.2).
    public function __construct(private readonly FieldCipher $cipher) {}

    public function generate(Request $request)
    {
        $filePath = null;

        try {
            $validated = $request->validate([
                'title'             => 'required|string|max:255',
                'availableTime'     => 'required|integer|min:10',
                'difficulty'        => 'required|in:easy,medium,hard',
                'technique'         => 'required|in:pomodoro,leitner',
                'cardCount'         => 'required_if:technique,leitner|integer|min:1|max:70',
                'input_mode'        => 'required|in:file,topic',
                'file'              => 'required_if:input_mode,file|nullable|file|max:10240|mimes:pdf,docx,txt',
                'topic'             => 'required_if:input_mode,topic|nullable|string|max:255',
                'topic_description' => 'required_if:input_mode,topic|nullable|string|max:3000',
            ]);

            $user = $request->user();

            if (!$user) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }

            // Daily limit check
            $today = now()->startOfDay();
            $count = DB::table('session_generation_jobs')
                ->where('user_id', $user->getAuthIdentifier())
                ->where('status', '!=', 'failed')
                ->whereDate('created_at', today())
                ->count();

            if ($count >= 10) {
                return response()->json([
                    'message' => 'Daily limit reached. You can generate up to 10 sessions per day.',
                    'limit_reached' => true,
                ], 429);
            }

            $inputMode = $validated['input_mode'];
            
            // Keep the uploaded file outside of the job payload, because UploadedFile is not serializable.
            $file = $request->file('file');
            unset($validated['file']);
            
            if ($inputMode === 'file' && $file) {
                // Store the uploaded file in a temp location for the queue worker
                $extension = strtolower($file->getClientOriginalExtension());
                $tempFileName = 'temp_generations/' . Str::uuid() . '.' . $extension;
                $filePath = $file->storeAs('temp', $tempFileName, 'local');
            }

            // Create a generation job record
            $jobId = (string) Str::uuid();
            $userId = (int) $user->getAuthIdentifier();

            DB::transaction(function () use ($jobId, $userId, $validated, $filePath, $inputMode): void {
                DB::table('session_generation_jobs')->insert([
                    'id'                => $jobId,
                    'user_id'           => $userId,
                    'status'            => 'pending',
                    'validated_data'    => $this->cipher->encryptJson($validated),
                    'topic'             => $validated['topic'] ?? null,
                    'topic_description' => $this->cipher->encrypt($validated['topic_description'] ?? null),
                    'file_path'         => $filePath,
                    'created_at'        => now(),
                ]);

                GenerateStudySession::dispatch($jobId, $validated, $filePath, $userId, $inputMode);
            });

            return response()->json([
                'message' => 'Study session generation has been queued.',
                'data'    => [
                    'job_id' => $jobId,
                ],
            ], 202);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Throwable $e) {
            if ($filePath) {
                Storage::disk('local')->delete($filePath);
            }

            return response()->json([
                'message' => 'Failed to queue study session generation.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function generationStatus(Request $request, string $jobId)
    {
        try {
            $userId = (int) $request->user()->getAuthIdentifier();

            $job = DB::table('session_generation_jobs')
                ->where('id', $jobId)
                ->where('user_id', $userId)
                ->select(['id', 'status', 'result_data', 'error_message', 'created_at', 'updated_at'])
                ->first();

            if (!$job) {
                return response()->json(['message' => 'Generation job not found.'], 404);
            }

            if (in_array($job->status, ['pending', 'processing'], true)
                && Carbon::parse($job->created_at)->lt(now()->subMinutes(10))
                && ! DB::table('jobs')->where('payload', 'like', "%{$jobId}%")->exists()
            ) {
                $job->status = 'failed';
                $job->error_message = 'Generation job expired before it could be processed. Please try again.';

                DB::table('session_generation_jobs')
                    ->where('id', $jobId)
                    ->update([
                        'status' => $job->status,
                        'error_message' => $job->error_message,
                        'updated_at' => now(),
                    ]);
            }

            $response = [
                'job_id' => $job->id,
                'status' => $job->status,
            ];

            if ($job->status === 'completed' && $job->result_data) {
                $resultData = json_decode((string) $this->cipher->decrypt($job->result_data), true);
                $response['result'] = $resultData;
            }

            if ($job->status === 'failed') {
                $response['error'] = $job->error_message;
            }

            return response()->json($response);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to check generation status.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function dashboard(Request $request)
    {
        $userId = (int) $request->user()->getAuthIdentifier();

        $recentSessions = DB::table('study_sessions')
            ->join('materials', 'materials.material_id', '=', 'study_sessions.material_id')
            ->leftJoin('pomodoro', 'pomodoro.session_id', '=', 'study_sessions.session_id')
            ->leftJoin('leitner', 'leitner.session_id', '=', 'study_sessions.session_id')
            ->where('study_sessions.user_id', $userId)
            ->whereIn('study_sessions.status', ['completed', 'terminated', 'cancelled', 'canceled'])
            ->orderByDesc('study_sessions.created_at')
            ->select([
                'study_sessions.session_id',
                'study_sessions.session_type',
                'study_sessions.status',
                'study_sessions.created_at',
                'study_sessions.completed_at',
                'materials.title',
                'pomodoro.duration as pomodoro_duration',
                'pomodoro.session_data as pomodoro_session_data',
                'leitner.session_data as leitner_session_data',
            ])
            ->limit(5)
            ->get()
            ->map(fn ($session) => $this->formatSessionCard($session));

        $startOfWeek = Carbon::now()->startOfWeek();
        $endOfWeek = Carbon::now()->endOfWeek();

        $weekSessions = DB::table('study_sessions')
            ->leftJoin('pomodoro', 'pomodoro.session_id', '=', 'study_sessions.session_id')
            ->leftJoin('leitner', 'leitner.session_id', '=', 'study_sessions.session_id')
            ->where('study_sessions.user_id', $userId)
            ->whereBetween('study_sessions.created_at', [$startOfWeek, $endOfWeek])
            ->select([
                'study_sessions.session_id',
                'study_sessions.session_type',
                'study_sessions.status',
                'study_sessions.created_at',
                'pomodoro.duration as pomodoro_duration',
                'pomodoro.session_data as pomodoro_session_data',
                'leitner.session_data as leitner_session_data',
            ])
            ->get();

        $days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        $weekData = [];
        $totalMinutes = 0;
        $pomodoroCount = 0;
        $leitnerCount = 0;

        foreach ($days as $day) {
            $weekData[$day] = ['planned' => 0, 'actual' => 0];
        }

        foreach ($weekSessions as $session) {
            $day = Carbon::parse($session->created_at)->format('D');
            
            $data = $this->decodeSessionData($session->pomodoro_session_data ?? $session->leitner_session_data ?? null);
            
            $plannedDuration = (int) ($session->pomodoro_duration ?? $data['totalDuration'] ?? 0);
            
            $actualDuration = 0;
            
            if (in_array(strtolower($session->status), ['completed', 'terminated', 'cancelled', 'canceled'])) {
                if ($session->session_type === 'pomodoro') {
                    $pomodoroCount++;
                    $actualDuration = $plannedDuration;
                } else {
                    $leitnerCount++;
                    $actualDuration = $plannedDuration;
                }
                $totalMinutes += $actualDuration;
            }

            if (isset($weekData[$day])) {
                $weekData[$day]['planned'] += $plannedDuration / 60;
                $weekData[$day]['actual'] += $actualDuration / 60;
            }
        }
        
        $weekDataArray = [];
        foreach ($days as $i => $day) {
            $date = Carbon::now()->startOfWeek()->addDays($i);
            $weekDataArray[] = [
                'day' => $date->format('j M'),
                'planned' => round($weekData[$day]['planned'], 1),
                'actual' => round($weekData[$day]['actual'], 1)
            ];
        }

        $topTechnique = 'None';
        if ($pomodoroCount > 0 || $leitnerCount > 0) {
            $topTechnique = $pomodoroCount >= $leitnerCount ? 'Pomodoro' : 'Leitner';
        }

        $hours = floor($totalMinutes / 60);
        $minutes = $totalMinutes % 60;
        $timeSpent = "{$hours}h {$minutes}m";

        return Inertia::render('Dashboard', [
            'recentSessions' => $recentSessions,
            'weekData' => $weekDataArray,
            'stats' => [
                'timeSpent' => $timeSpent,
                'topTechnique' => $topTechnique
            ]
        ]);
    }

    public function index(Request $request)
    {
        return Inertia::render('Sessions', [
            'sessions' => $this->sessionsForUser((int) $request->user()->getAuthIdentifier(), activeOnly: true),
        ]);
    }

    public function library(Request $request)
    {
        return Inertia::render('Library', [
            'sessions' => $this->sessionsForUser((int) $request->user()->getAuthIdentifier(), finishedOnly: true),
        ]);
    }

    public function history(Request $request)
    {
        return Inertia::render('Library', [
            'sessions' => $this->sessionsForUser((int) $request->user()->getAuthIdentifier(), finishedOnly: true),
            'title' => 'Session History',
            'description' => 'Review every study session you have generated.',
        ]);
    }

    public function showPomodoro(Request $request, int $session)
    {
        $record = $this->sessionRecord($request, $session, 'pomodoro');
        abort_if(!$record, 404);

        if ($record->status === 'pending') {
            DB::table('study_sessions')
                ->where('session_id', $session)
                ->update(['status' => 'in_progress']);
            $record->status = 'in_progress';
        }

        return Inertia::render('PomodoroSession', [
            'sessionPlan' => $this->decodeSessionData($record->session_data),
            'sessionRecord' => $this->formatSessionCard($record),
            'from' => $request->query('from', 'sessions'),
        ]);
    }

    public function showLeitner(Request $request, int $session)
    {
        $record = $this->sessionRecord($request, $session, 'leitner');
        abort_if(!$record, 404);

        if ($record->status === 'pending') {
            DB::table('study_sessions')
                ->where('session_id', $session)
                ->update(['status' => 'in_progress']);
            $record->status = 'in_progress';
        }

        $sessionData = $this->decodeSessionData($record->session_data);

        return Inertia::render('LeitnerSession', [
            'sessionPlan' => $sessionData,           // Pass full decoded data
            'sessionRecord' => $this->formatSessionCard($record),
            'from' => $request->query('from', 'sessions'),
        ]);
    }

    protected function sessionsForUser(int $userId, bool $finishedOnly = false, bool $activeOnly = false): array
    {
        $query = DB::table('study_sessions')
            ->join('materials', 'materials.material_id', '=', 'study_sessions.material_id')
            ->leftJoin('pomodoro', 'pomodoro.session_id', '=', 'study_sessions.session_id')
            ->leftJoin('leitner', 'leitner.session_id', '=', 'study_sessions.session_id')
            ->where('study_sessions.user_id', $userId)
            ->orderByDesc('study_sessions.created_at')
            ->select([
                'study_sessions.session_id',
                'study_sessions.session_type',
                'study_sessions.status',
                'study_sessions.created_at',
                'study_sessions.completed_at',
                'materials.title',
                'pomodoro.duration as pomodoro_duration',
                'pomodoro.session_data as pomodoro_session_data',
                'leitner.session_data as leitner_session_data',
            ]);

        if ($finishedOnly) {
            $query->whereIn('study_sessions.status', ['completed', 'terminated', 'cancelled', 'canceled']);
        } elseif ($activeOnly) {
            $query->whereNotIn('study_sessions.status', ['completed', 'terminated', 'cancelled', 'canceled']);
        }

        return $query->get()
            ->map(fn ($session) => $this->formatSessionCard($session))
            ->all();
    }

    protected function sessionRecord(Request $request, int $sessionId, string $type): ?object
    {
        $query = DB::table('study_sessions')
            ->join('materials', 'materials.material_id', '=', 'study_sessions.material_id')
            ->where('study_sessions.user_id', (int) $request->user()->getAuthIdentifier())
            ->where('study_sessions.session_id', $sessionId)
            ->where('study_sessions.session_type', $type);

        if ($type === 'pomodoro') {
            $query->join('pomodoro', 'pomodoro.session_id', '=', 'study_sessions.session_id')
                ->select([
                    'study_sessions.session_id',
                    'study_sessions.session_type',
                    'study_sessions.status',
                    'study_sessions.created_at',
                    'study_sessions.completed_at',
                    'materials.title',
                    'pomodoro.duration as pomodoro_duration',
                    'pomodoro.session_data',
                ]);
        } else {
            $query->join('leitner', 'leitner.session_id', '=', 'study_sessions.session_id')
                ->select([
                    'study_sessions.session_id',
                    'study_sessions.session_type',
                    'study_sessions.status',
                    'study_sessions.created_at',
                    'study_sessions.completed_at',
                    'materials.title',
                    'leitner.session_data',
                ]);
        }

        return $query->first();
    }

    protected function decodeSessionData(?string $sessionData): array
    {
        return $this->cipher->decryptJson($sessionData);
    }

    protected function formatSessionCard(object $session): array
    {
        $type = (string) $session->session_type;
        $data = $this->decodeSessionData($session->pomodoro_session_data ?? $session->leitner_session_data ?? $session->session_data ?? null);
        $duration = (int) ($session->pomodoro_duration ?? $data['totalDuration'] ?? 0);
        $status = $this->formatStatus((string) $session->status);

        $progress = $status === 'Completed' ? 100 : 0;
        $progressText = null;

        if ($type === 'leitner' && isset($data['cards']) && is_array($data['cards'])) {
            $totalCards = count($data['cards']);
            if ($totalCards > 0) {
                $mastered = 0;
                foreach ($data['cards'] as $card) {
                    if (isset($card['box']) && $card['box'] == 4) {
                        $mastered++;
                    }
                }
                $progress = (int) round(($mastered / $totalCards) * 100);
                $progressText = "{$mastered}/{$totalCards} Mastered";
            }
        } elseif ($type === 'pomodoro' && $status !== 'Completed') {
            $phases = $data['phases'] ?? $data['sessions'] ?? [];
            if (is_array($phases) && count($phases) > 0) {
                $currentPhaseIndex = (int) ($data['currentPhaseIndex'] ?? 0);
                
                $totalSeconds = 0;
                foreach ($phases as $phase) {
                    $t = strtolower($phase['type'] ?? 'task');
                    $defaultDur = $t === 'break' ? 5 : 25;
                    $totalSeconds += max(1, (int) ($phase['duration'] ?? $defaultDur)) * 60;
                }

                $elapsedSeconds = 0;
                for ($i = 0; $i < $currentPhaseIndex; $i++) {
                    if (isset($phases[$i])) {
                        $t = strtolower($phases[$i]['type'] ?? 'task');
                        $defaultDur = $t === 'break' ? 5 : 25;
                        $elapsedSeconds += max(1, (int) ($phases[$i]['duration'] ?? $defaultDur)) * 60;
                    }
                }
                
                if (isset($phases[$currentPhaseIndex])) {
                    $t = strtolower($phases[$currentPhaseIndex]['type'] ?? 'task');
                    $defaultDur = $t === 'break' ? 5 : 25;
                    $currentPhaseDuration = max(1, (int) ($phases[$currentPhaseIndex]['duration'] ?? $defaultDur)) * 60;
                    $secondsLeft = isset($data['secondsLeft']) ? (int) $data['secondsLeft'] : $currentPhaseDuration;
                    
                    $elapsedSeconds += ($currentPhaseDuration - $secondsLeft);
                }
                
                if ($totalSeconds > 0) {
                    $progress = (int) round(($elapsedSeconds / $totalSeconds) * 100);
                }
                
                $progress = max(0, min(100, $progress));
            }
        }

        return [
            'id' => (int) $session->session_id,
            'title' => (string) ($data['title'] ?? $session->title ?? 'Untitled Session'),
            'technique' => $type === 'pomodoro' ? 'Pomodoro Technique' : 'Leitner System',
            'type' => $type,
            'date' => Carbon::parse($session->created_at)->format('F j, Y'),
            'progress' => $progress,
            'progressText' => $progressText,
            'duration' => $duration > 0 ? "{$duration} mins" : 'Not timed yet',
            'status' => $status,
            'href' => route($type === 'pomodoro' ? 'sessions.pomodoro.show' : 'sessions.leitner.show', ['session' => $session->session_id]),
        ];
    }

    protected function formatStatus(string $status): string
    {
        return match (strtolower($status)) {
            'completed' => 'Completed',
            'terminated', 'cancelled', 'canceled' => 'Terminated',
            default => 'In Progress',
        };
    }

    public function complete(Request $request, int $session)
    {
        try {
            $userId = (int) $request->user()->getAuthIdentifier();
            $updated = DB::table('study_sessions')
                ->where('session_id', $session)
                ->where('user_id', $userId)
                ->update([
                    'status' => 'completed',
                    'completed_at' => Carbon::now(),
                ]);

            if ($updated === 0) {
                return response()->json(['message' => 'Session not found'], 404);
            }

            // Persist final card state if provided (Leitner sessions)
            $cards = $request->input('cards');
            $reviewTurn = $request->input('reviewTurn');

            if (!is_null($cards)) {
                $existingData = DB::table('leitner')
                    ->where('session_id', $session)
                    ->value('session_data');

                $decoded = $this->decodeSessionData(is_string($existingData) ? $existingData : null);
                $decoded['cards'] = $cards;
                $decoded['reviewTurn'] = $reviewTurn ?? ($decoded['reviewTurn'] ?? 0);

                DB::table('leitner')
                    ->where('session_id', $session)
                    ->update(['session_data' => $this->cipher->encryptJson($decoded)]);

                foreach ($cards as $card) {
                    if (isset($card['id'], $card['box'])) {
                        DB::table('leitner_tasks')
                            ->where('session_id', $session)
                            ->where('order_no', $card['id'])
                            ->update([
                                'box_level' => $card['box'],
                                'reviewed_at' => Carbon::now(),
                            ]);
                    }
                }
            }

            return response()->json(['message' => 'Session completed successfully']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to complete session',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function saveProgress(Request $request, int $session)
    {
        try {
            $userId = (int) $request->user()->getAuthIdentifier();

            // Verify the session belongs to this user and is a leitner session
            $exists = DB::table('study_sessions')
                ->where('session_id', $session)
                ->where('user_id', $userId)
                ->where('session_type', 'leitner')
                ->exists();

            if (!$exists) {
                return response()->json(['message' => 'Session not found'], 404);
            }

            $cards = $request->input('cards');
            $reviewTurn = $request->input('reviewTurn', 0);

            if (!is_array($cards)) {
                return response()->json(['message' => 'Invalid card data'], 422);
            }

            // Merge into existing session_data to preserve other fields (title, overview, etc.)
            $existingData = DB::table('leitner')
                ->where('session_id', $session)
                ->value('session_data');

            $decoded = $this->decodeSessionData(is_string($existingData) ? $existingData : null);
            $decoded['cards'] = $cards;
            $decoded['reviewTurn'] = $reviewTurn;

            DB::table('leitner')
                ->where('session_id', $session)
                ->update(['session_data' => $this->cipher->encryptJson($decoded)]);

            foreach ($cards as $card) {
                if (isset($card['id'], $card['box'])) {
                    DB::table('leitner_tasks')
                        ->where('session_id', $session)
                        ->where('order_no', $card['id'])
                        ->update([
                            'box_level' => $card['box'],
                            'reviewed_at' => Carbon::now(),
                        ]);
                }
            }

            return response()->json(['message' => 'Progress saved']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to save progress',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function savePomodoroProgress(Request $request, int $session)
    {
        try {
            $userId = (int) $request->user()->getAuthIdentifier();

            // Verify the session belongs to this user and is a pomodoro session
            $exists = DB::table('study_sessions')
                ->where('session_id', $session)
                ->where('user_id', $userId)
                ->where('session_type', 'pomodoro')
                ->exists();

            if (!$exists) {
                return response()->json(['message' => 'Session not found'], 404);
            }

            $currentPhaseIndex = $request->input('currentPhaseIndex', 0);
            $secondsLeft = $request->input('secondsLeft');

            $existingData = DB::table('pomodoro')
                ->where('session_id', $session)
                ->value('session_data');

            $decoded = $this->decodeSessionData(is_string($existingData) ? $existingData : null);
            $decoded['currentPhaseIndex'] = $currentPhaseIndex;
            if ($secondsLeft !== null) {
                $decoded['secondsLeft'] = $secondsLeft;
            }

            DB::table('pomodoro')
                ->where('session_id', $session)
                ->update(['session_data' => $this->cipher->encryptJson($decoded)]);

            return response()->json(['message' => 'Progress saved']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to save progress',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function terminate(Request $request, int $session)
    {
        try {
            $userId = (int) $request->user()->getAuthIdentifier();

            $updated = DB::table('study_sessions')
                ->where('session_id', $session)
                ->where('user_id', $userId)
                ->update([
                    'status' => 'terminated',
                ]);

            if ($updated === 0) {
                return response()->json(['message' => 'Session not found'], 404);
            }

            return response()->json(['message' => 'Session terminated successfully']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to terminate session',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function destroy(Request $request, int $session)
    {
        try {
            $userId = (int) $request->user()->getAuthIdentifier();

            $deleted = DB::table('study_sessions')
                ->where('session_id', $session)
                ->where('user_id', $userId)
                ->delete();

            if ($deleted === 0) {
                return response()->json(['message' => 'Session not found'], 404);
            }

            return response()->json(['message' => 'Session deleted successfully']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to delete session',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
