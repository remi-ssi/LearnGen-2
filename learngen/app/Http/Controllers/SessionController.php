<?php
namespace App\Http\Controllers;

use App\Services\DocumentTextExtractor;
use App\Services\GeminiService;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    protected DocumentTextExtractor $extractor;
    protected GeminiService $geminiService;

    public function __construct(DocumentTextExtractor $extractor, GeminiService $geminiService)
    {
        $this->extractor = $extractor;
        $this->geminiService = $geminiService;
    }

    public function generate(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'availableTime' => 'required|integer|min:10',
                'difficulty' => 'required|in:easy,medium,hard',
                'technique' => 'required|in:pomodoro,leitner',
                'cardCount' => 'required_if:technique,leitner|integer|min:1|max:70',
                'file' => 'required|file|max:10240|mimes:pdf,docx,txt',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $e->errors(),
            ], 422);
        }

        try {
            $extractedText = $this->extractor->extract($request->file('file'));
            $session = null;
            $promptText = null;

            if (in_array($validated['technique'], ['pomodoro', 'leitner'], true)) {
                $result = $this->geminiService->generateStudySession([
                    ...$validated,
                    'extractedText' => $extractedText,
                ]);

                $promptText = $result['text'];
                $session = $this->geminiService->normalizeStudySession([
                    ...$validated,
                    'extractedText' => $extractedText,
                ], $result['text']);
            }

            return response()->json([
                'message' => $session ? 'Study session generated successfully.' : 'Text extracted successfully.',
                'data' => [
                    'title' => $validated['title'],
                    'availableTime' => $validated['availableTime'],
                    'difficulty' => $validated['difficulty'],
                    'technique' => $validated['technique'],
                    'extractedText' => $extractedText,
                    'prompt' => $promptText,
                    'session' => $session,
                    'raw' => $session ? $result['raw'] : null,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to generate the study session.',
                'errors' => [
                    'general' => [$e->getMessage()],
                ],
            ], 422);
        }
    }
}