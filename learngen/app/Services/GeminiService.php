<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class GeminiService
{
    protected array $fallbackModels = [
        'gemini-2.0-flash-lite',
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
    ];

    public function generateStudySession(array $input): array
    {
        $apiKey = config('services.gemini.api_key');
        $preferredModel = config('services.gemini.model', 'gemini-2.0-flash-lite');

        if (!$apiKey) {
            throw new RuntimeException('Gemini API key is not configured.');
        }

        $prompt = $this->buildPrompt($input);
        $models = array_values(array_unique(array_merge([$preferredModel], $this->fallbackModels)));
        $lastException = null;

        foreach ($models as $model) {
            try {
                return $this->callGenerateContent($model, $prompt, $apiKey);
            } catch (RuntimeException $e) {
                $message = $e->getMessage();
                $lastException = $e;

                if (! $this->shouldFallback($message, $model)) {
                    throw $e;
                }
            }
        }

        throw new RuntimeException('Gemini request failed on all attempted models: ' . ($lastException?->getMessage() ?? 'unknown error'));
    }

    protected function callGenerateContent(string $model, string $prompt, string $apiKey): array
    {
        $endpoint = sprintf(
            'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s',
            $model,
            $apiKey
        );

        $response = Http::asJson()->post($endpoint, [
            'contents' => [[
                'parts' => [[
                    'text' => $prompt,
                ]],
            ]],
            'generationConfig' => [
                'temperature' => 0.7,
                'maxOutputTokens' => 2048,
            ],
        ]);

        if (!$response->successful()) {
            $message = $response->json('error.message') ?? 'Gemini request failed.';
            throw new RuntimeException("Model {$model}: {$message}");
        }

        $text = data_get($response->json(), 'candidates.0.content.parts.0.text', '');

        return [
            'raw' => $response->json(),
            'text' => $text,
        ];
    }

    protected function shouldFallback(string $message, string $model): bool
    {
        if (stripos($message, 'quota') !== false) {
            return true;
        }

        if (stripos($message, 'not found') !== false || stripos($message, 'unsupported') !== false) {
            return true;
        }

        return false;
    }

    protected function buildPrompt(array $input): string
    {
        $title = $input['title'] ?? 'Untitled session';
        $availableTime = $input['availableTime'] ?? '';
        $difficulty = $input['difficulty'] ?? 'medium';
        $technique = $input['technique'] ?? 'pomodoro';
        $extractedText = trim((string) ($input['extractedText'] ?? ''));

        if ($technique === 'leitner') {
            return <<<PROMPT
You are an expert study coach.

Create a Leitner flashcard study session as strict JSON only.

Session title: {$title}
Available time: {$availableTime} minutes
Difficulty: {$difficulty}

Source material:
{$extractedText}

Return JSON in this shape:
{
  "title": string,
  "technique": "leitner",
  "difficulty": string,
  "overview": string,
  "focusAreas": [string],
  "cards": [
    {"question": string, "answer": string, "box": 1}
  ]
}

Use 6 to 12 flashcards, keep answers concise, and return JSON only.
PROMPT;
        }

        return <<<PROMPT
You are an expert study coach.

Create a Pomodoro study session plan as strict JSON only.

Session title: {$title}
Available time: {$availableTime} minutes
Difficulty: {$difficulty}
Study technique: {$technique}

Source material:
{$extractedText}

Return JSON in this shape:
{
  "title": string,
  "technique": "pomodoro",
  "difficulty": string,
  "overview": string,
  "focusAreas": [string],
  "sessions": [
    {"id": 1, "topic": string, "shortDesc": string, "goal": string, "duration": number}
  ]
}

Create 2 to 5 Pomodoro blocks that fit within the available time, keep the topics tightly scoped, and return JSON only.
PROMPT;
    }

    public function normalizeStudySession(array $input, string $text): array
    {
        $structured = $this->parseStructuredResponse($text);

        if (is_array($structured)) {
            return $structured;
        }

        $technique = $input['technique'] ?? 'pomodoro';
        $sessionKey = $technique === 'leitner' ? 'cards' : 'sessions';

        return [
            'title' => $input['title'] ?? 'Untitled session',
            'technique' => $technique,
            'difficulty' => $input['difficulty'] ?? 'medium',
            'overview' => $text,
            'focusAreas' => [],
            $sessionKey => [],
        ];
    }

    protected function parseStructuredResponse(string $text): ?array
    {
        $cleaned = trim($text);

        if ($cleaned === '') {
            return null;
        }

        if (str_starts_with($cleaned, '```')) {
            $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
            $cleaned = preg_replace('/\s*```$/', '', $cleaned) ?? $cleaned;
            $cleaned = trim($cleaned);
        }

        $decoded = json_decode($cleaned, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            return $decoded;
        }

        if (preg_match('/\{.*\}/s', $cleaned, $matches)) {
            $decoded = json_decode($matches[0], true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                return $decoded;
            }
        }

        return null;
    }
}