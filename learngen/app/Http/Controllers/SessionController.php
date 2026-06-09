<?php

namespace App\Http\Controllers;

use App\Services\StudySessionService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    public function __construct(
        protected StudySessionService $studySessionService   // Constructor Property Promotion
    ) {}

    public function generate(Request $request)
    {
        try {
            $validated = $request->validate([
                'title'         => 'required|string|max:255',
                'availableTime' => 'required|integer|min:10',
                'difficulty'    => 'required|in:easy,medium,hard',
                'technique'     => 'required|in:pomodoro,leitner',
                'cardCount'     => 'required_if:technique,leitner|integer|min:1|max:70',
                'file'          => 'required|file|max:10240|mimes:pdf,docx,txt',
            ]);

            $user = $request->user();

            if (!$user) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }

            $result = $this->studySessionService->generate(
                $validated,
                $request->file('file'),
                (int) $user->getAuthIdentifier()
            );

            return response()->json([
                'message' => 'Study session generated successfully.',
                'data'    => [
                    'materialId' => $result['material_id'],
                    'sessionId' => $result['session_id'],
                    'technique' => $validated['technique'],
                    'session' => $result['session'],
                    'extractedText' => $result['extractedText'],
                    'prompt' => $result['prompt'] ?? null,
                    'redirectUrl' => route(
                        $validated['technique'] === 'pomodoro' ? 'sessions.pomodoro.show' : 'sessions.leitner.show',
                        ['session' => $result['session_id']]
                    ),
                ],
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to generate study session.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function index(Request $request)
    {
        return Inertia::render('Sessions', [
            'sessions' => $this->sessionsForUser((int) $request->user()->getAuthIdentifier()),
        ]);
    }

    public function library(Request $request)
    {
        return Inertia::render('Library', [
            'sessions' => $this->sessionsForUser((int) $request->user()->getAuthIdentifier()),
        ]);
    }

    public function history(Request $request)
    {
        return Inertia::render('Library', [
            'sessions' => $this->sessionsForUser((int) $request->user()->getAuthIdentifier()),
            'title' => 'Session History',
            'description' => 'Review every study session you have generated.',
        ]);
    }

    public function showPomodoro(Request $request, int $session)
    {
        $record = $this->sessionRecord($request, $session, 'pomodoro');
        abort_if(!$record, 404);

        return Inertia::render('PomodoroSession', [
            'sessionPlan' => $this->decodeSessionData($record->session_data),
            'sessionRecord' => $this->formatSessionCard($record),
        ]);
    }

    public function showLeitner(Request $request, int $session)
    {
        $record = $this->sessionRecord($request, $session, 'leitner');
        abort_if(!$record, 404);

        $sessionData = $this->decodeSessionData($record->session_data);

        return Inertia::render('LeitnerSession', [
            'sessionPlan' => $sessionData,           // Pass full decoded data
            'sessionRecord' => $this->formatSessionCard($record),
        ]);
    }

    protected function sessionsForUser(int $userId): array
    {
        return DB::table('study_sessions')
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
            ])
            ->get()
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
        $decoded = json_decode((string) $sessionData, true);

        return is_array($decoded) ? $decoded : [];
    }

    protected function formatSessionCard(object $session): array
    {
        $type = (string) $session->session_type;
        $data = $this->decodeSessionData($session->pomodoro_session_data ?? $session->leitner_session_data ?? $session->session_data ?? null);
        $duration = (int) ($session->pomodoro_duration ?? $data['totalDuration'] ?? 0);
        $status = $this->formatStatus((string) $session->status);

        return [
            'id' => (int) $session->session_id,
            'title' => (string) ($data['title'] ?? $session->title ?? 'Untitled Session'),
            'technique' => $type === 'pomodoro' ? 'Pomodoro Technique' : 'Leitner System',
            'type' => $type,
            'date' => Carbon::parse($session->created_at)->format('F j, Y'),
            'progress' => $status === 'Completed' ? 100 : 0,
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

            return response()->json(['message' => 'Session completed successfully']);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to complete session',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
