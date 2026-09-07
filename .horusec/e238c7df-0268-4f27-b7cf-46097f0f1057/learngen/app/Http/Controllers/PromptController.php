<?php
namespace App\Http\Controllers;

use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PromptController extends Controller
{
    public function __construct(protected GeminiService $geminiService)
    {
    }

    public function generate(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'availableTime' => 'required|integer|min:10',
                'difficulty' => 'required|in:easy,medium,hard',
                'technique' => 'required|in:pomodoro,leitner',
                'extractedText' => 'required|string|min:10',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $e->errors(),
            ], 422);
        }

        try {
            $result = $this->geminiService->generateStudySession($validated);
            $session = $this->geminiService->normalizeStudySession($validated, $result['text']);

            return response()->json([
                'message' => 'Study session generated successfully.',
                'data' => [
                    'prompt' => $result['text'],
                    'session' => $session,
                    'raw' => $result['raw'],
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to generate a study session.',
                'errors' => [
                    'gemini' => [$e->getMessage()],
                ],
            ], 422);
        }
    }
}
?>