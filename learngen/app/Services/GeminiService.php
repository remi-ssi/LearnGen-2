<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class GeminiService
{
    protected array $fallbackModels = [
<<<<<<< HEAD
        'gemini-2.0-flash-lite',
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
=======
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-1.5-flash',
        'gemini-1.5-pro',
>>>>>>> learngen-1/feat/updated-session
    ];

    public function generateStudySession(array $input): array
    {
        $apiKey = config('services.gemini.api_key');
<<<<<<< HEAD
        $preferredModel = config('services.gemini.model', 'gemini-2.0-flash-lite');
=======
        $preferredModel = config('services.gemini.model', 'gemini-2.5-flash');
>>>>>>> learngen-1/feat/updated-session

        if (!$apiKey) {
            throw new RuntimeException('Gemini API key is not configured.');
        }

        $prompt = $this->buildPrompt($input);
        $models = array_values(array_unique(array_merge([$preferredModel], $this->fallbackModels)));
        $lastException = null;
<<<<<<< HEAD

        foreach ($models as $model) {
            try {
                return $this->callGenerateContent($model, $prompt, $apiKey);
            } catch (RuntimeException $e) {
                $message = $e->getMessage();
                $lastException = $e;
=======
        $attemptedModels = [];

        foreach ($models as $index => $model) {
            try {
                if ($index > 0) {
                    // Brief pause between model fallbacks to avoid back-to-back rate limits
                    sleep(2);
                }
                $result = $this->callGenerateContent($model, $prompt, $apiKey);
                if ($index > 0) {
                    \Log::info('Gemini fallback succeeded', ['model' => $model, 'attempt' => $index + 1]);
                }
                return $result;
            } catch (RuntimeException $e) {
                $message = $e->getMessage();
                $lastException = $e;
                $attemptedModels[] = $model;

                \Log::warning('Gemini model failed, trying fallback', [
                    'model'    => $model,
                    'reason'   => $message,
                    'attempt'  => $index + 1,
                    'of_total' => count($models),
                ]);
>>>>>>> learngen-1/feat/updated-session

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

<<<<<<< HEAD
        $response = Http::asJson()->post($endpoint, [
=======
        $response = Http::timeout(60)->asJson()->post($endpoint, [
>>>>>>> learngen-1/feat/updated-session
            'contents' => [[
                'parts' => [[
                    'text' => $prompt,
                ]],
            ]],
            'generationConfig' => [
                'temperature' => 0.7,
<<<<<<< HEAD
                'maxOutputTokens' => 2048,
=======
                'maxOutputTokens' => 8192,
>>>>>>> learngen-1/feat/updated-session
            ],
        ]);

        if (!$response->successful()) {
            $message = $response->json('error.message') ?? 'Gemini request failed.';
            throw new RuntimeException("Model {$model}: {$message}");
        }

<<<<<<< HEAD
        $text = data_get($response->json(), 'candidates.0.content.parts.0.text', '');

        return [
            'raw' => $response->json(),
=======
        $text       = data_get($response->json(), 'candidates.0.content.parts.0.text', '');
        $finishReason = data_get($response->json(), 'candidates.0.finishReason', '');

        if ($finishReason === 'MAX_TOKENS') {
            throw new RuntimeException(
                "Model {$model}: Response was truncated (MAX_TOKENS). The document may be too large or the model output limit was hit."
            );
        }

        return [
            'raw'  => $response->json(),
>>>>>>> learngen-1/feat/updated-session
            'text' => $text,
        ];
    }

    protected function shouldFallback(string $message, string $model): bool
    {
        if (stripos($message, 'quota') !== false) {
            return true;
        }

        if (stripos($message, 'high demand') !== false || stripos($message, 'try again later') !== false) {
            return true;
        }

        if (stripos($message, 'rate limit') !== false || stripos($message, 'resource exhausted') !== false) {
            return true;
        }

        if (stripos($message, 'too many requests') !== false || stripos($message, 'service unavailable') !== false) {
            return true;
        }

        if (stripos($message, 'not found') !== false || stripos($message, 'unsupported') !== false) {
            return true;
        }

<<<<<<< HEAD
=======
        // Input too large / payload size exceeded
        if (stripos($message, 'invalid_argument') !== false
            || stripos($message, 'request payload size') !== false
            || stripos($message, 'exceeds the limit') !== false
            || stripos($message, 'input is too long') !== false
        ) {
            return true;
        }

>>>>>>> learngen-1/feat/updated-session
        return false;
    }

    protected function buildPrompt(array $input): string
    {
        $title = $input['title'] ?? 'Untitled session';
        $availableTime = $input['availableTime'] ?? '';
        $difficulty = $input['difficulty'] ?? 'medium';
        $technique = $input['technique'] ?? 'pomodoro';
        $cardCount = max(1, (int) ($input['cardCount'] ?? 10));
<<<<<<< HEAD
        $extractedText = trim((string) ($input['extractedText'] ?? ''));
        $extractedText = mb_substr($extractedText, 0, 20000);
=======
        
        $hasTopic = !empty($input['topic']) && !empty($input['topic_description']);
        $extractedText = trim((string) ($input['extractedText'] ?? ''));
        $extractedText = mb_substr($extractedText, 0, 80000);

        if ($hasTopic) {
            $sourceSection = "Topic: " . $input['topic'] . "\nDescription:\n" . $input['topic_description'];
        } else {
            $sourceSection = "Source material:\n" . $extractedText;
        }
>>>>>>> learngen-1/feat/updated-session

        if ($technique === 'leitner') {
            return <<<PROMPT
You are an expert study coach.

Create a Leitner flashcard study session as strict JSON only.

Session title: {$title}
Available time: {$availableTime} minutes
Difficulty: {$difficulty}
Number of cards: {$cardCount}

<<<<<<< HEAD
Source material:
{$extractedText}
=======
{$sourceSection}
>>>>>>> learngen-1/feat/updated-session

Return JSON in this shape:
{
  "title": string,
  "technique": "leitner",
  "difficulty": string,
  "overview": string,
  "focusAreas": [string],
  "cards": [
        {"id": number, "question": string, "answer": string, "box": 1}
  ]
}

Use exactly {$cardCount} flashcards, keep answers concise, start every card in box 1, and return JSON only.
PROMPT;
        }

        return <<<PROMPT
You are an expert study coach.

Create a Pomodoro study session plan as strict JSON only.

Session title: {$title}
Available time: {$availableTime} minutes
Difficulty: {$difficulty}
Study technique: {$technique}

<<<<<<< HEAD
Source material:
{$extractedText}
=======
{$sourceSection}
>>>>>>> learngen-1/feat/updated-session

Return JSON in this shape:
{
  "title": string,
  "technique": "pomodoro",
  "difficulty": string,
  "overview": string,
  "focusAreas": [string],
  "totalDuration": number,
  "phases": [
    {
      "id": 1,
      "type": "task",
      "title": string,
      "shortDesc": string,
      "goal": string,
      "duration": number,
      "contentBlocks": [
        {"heading": string, "summary": string, "bullets": [string]}
      ]
    },
    {
      "id": 2,
      "type": "break",
      "title": string,
      "shortDesc": string,
      "goal": string,
      "duration": number
    }
  ]
}

Split the full source material into 2 to 5 task phases that collectively cover all of the content within the available time.
Add a short break phase after each task phase except, when needed to fit the time, you may end on a task phase.
Make each task phase tightly scoped, ordered, and easy to study.
For every task phase, include 2 to 4 contentBlocks that reorganize the extracted text into headings, summaries, and bullets.
The phases must flow in sequence so the template can automatically advance from task to break to the next task.
Keep the total planned time at or under the available time and return JSON only.
PROMPT;
    }

    public function normalizeStudySession(array $input, string $text): array
    {
        $structured = $this->parseStructuredResponse($text);

        if (is_array($structured)) {
            return $this->normalizeStructuredSession($input, $structured);
        }

        $technique = $input['technique'] ?? 'pomodoro';

        // Return technique-specific fallback structure
        if ($technique === 'leitner') {
            return [
                'title' => $input['title'] ?? 'Untitled session',
                'technique' => 'leitner',
                'difficulty' => $input['difficulty'] ?? 'medium',
                'overview' => $text,
                'focusAreas' => [],
                'cardCount' => 0,
                'cards' => [],
            ];
        }

        return [
            'title' => $input['title'] ?? 'Untitled session',
            'technique' => 'pomodoro',
            'difficulty' => $input['difficulty'] ?? 'medium',
            'overview' => $text,
            'focusAreas' => [],
            'totalDuration' => (int) ($input['availableTime'] ?? 0),
            'phases' => [],
        ];
    }

    protected function normalizeStructuredSession(array $input, array $structured): array
    {
        $technique = $structured['technique'] ?? ($input['technique'] ?? 'pomodoro');

        if ($technique === 'leitner') {
            $cards = [];
            $sourceCards = is_array($structured['cards'] ?? null) ? $structured['cards'] : [];
            $targetCount = max(1, (int) ($input['cardCount'] ?? (count($sourceCards) ?: 10)));

            foreach ($sourceCards as $index => $card) {
                $cards[] = [
                    'id' => (int) ($card['id'] ?? $index + 1),
                    'question' => (string) ($card['question'] ?? 'Card ' . ($index + 1)),
                    'answer' => (string) ($card['answer'] ?? ''),
                    'box' => (int) ($card['box'] ?? 1),
<<<<<<< HEAD
=======
                    'nextReviewTurn' => 0,
>>>>>>> learngen-1/feat/updated-session
                ];
            }

            if (count($cards) > $targetCount) {
                $cards = array_slice($cards, 0, $targetCount);
            }

            return [
                'title' => $structured['title'] ?? ($input['title'] ?? 'Untitled session'),
                'technique' => 'leitner',
                'difficulty' => $structured['difficulty'] ?? ($input['difficulty'] ?? 'medium'),
                'overview' => $structured['overview'] ?? '',
                'focusAreas' => array_values(array_filter((array) ($structured['focusAreas'] ?? []))),
                'cardCount' => count($cards),
                'cards' => $cards,
            ];
        }

        $phases = $this->normalizePomodoroPhases($structured['phases'] ?? $structured['sessions'] ?? []);

        return [
            'title' => $structured['title'] ?? ($input['title'] ?? 'Untitled session'),
            'technique' => 'pomodoro',
            'difficulty' => $structured['difficulty'] ?? ($input['difficulty'] ?? 'medium'),
            'overview' => $structured['overview'] ?? '',
            'focusAreas' => array_values(array_filter((array) ($structured['focusAreas'] ?? []))),
            'totalDuration' => (int) ($structured['totalDuration'] ?? ($input['availableTime'] ?? 0)),
            'phases' => $phases,
            'sessions' => $phases,
        ];
    }

    protected function normalizePomodoroPhases(array $phases): array
    {
        $normalizedPhases = [];

        foreach (array_values($phases) as $index => $phase) {
            $type = strtolower((string) ($phase['type'] ?? 'task'));

            $normalizedPhases[] = [
                'id' => (int) ($phase['id'] ?? $index + 1),
                'type' => in_array($type, ['task', 'break'], true) ? $type : 'task',
                'title' => (string) ($phase['title'] ?? ('Phase ' . ($index + 1))),
                'shortDesc' => (string) ($phase['shortDesc'] ?? ''),
                'goal' => (string) ($phase['goal'] ?? ''),
                'duration' => max(1, (int) ($phase['duration'] ?? 25)),
                'contentBlocks' => $this->normalizeContentBlocks($phase['contentBlocks'] ?? []),
            ];
        }

        return $normalizedPhases;
    }

    protected function normalizeContentBlocks(array $blocks): array
    {
        $normalizedBlocks = [];

        foreach (array_values($blocks) as $index => $block) {
            $bullets = [];

            foreach ((array) ($block['bullets'] ?? []) as $bullet) {
                $bulletText = trim((string) $bullet);

                if ($bulletText !== '') {
                    $bullets[] = $bulletText;
                }
            }

            $normalizedBlocks[] = [
                'heading' => (string) ($block['heading'] ?? ('Section ' . ($index + 1))),
                'summary' => (string) ($block['summary'] ?? ''),
                'bullets' => $bullets,
            ];
        }

        return $normalizedBlocks;
    }

    protected function parseStructuredResponse(string $text): ?array
    {
        $cleaned = trim($text);

        if ($cleaned === '') {
            return null;
        }

        // First, check for top-level markdown wrapping
        if (str_starts_with($cleaned, '```')) {
            $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
            $cleaned = preg_replace('/\s*```$/s', '', $cleaned) ?? $cleaned;
            $cleaned = trim($cleaned);
        }

        // Try to decode the cleaned text
        $decoded = json_decode($cleaned, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            // Check if this looks like a valid session structure
            if ($this->isValidSessionStructure($decoded)) {
                return $decoded;
            }
            
            // If decoded successfully but has incomplete structure, 
            // check if overview/other fields contain nested markdown-wrapped JSON
            if (isset($decoded['overview']) && is_string($decoded['overview'])) {
                $nestedJson = $this->extractNestedJson($decoded['overview']);
                if ($nestedJson && $this->isValidSessionStructure($nestedJson)) {
                    // Merge nested JSON as the primary structure, preserving non-JSON fields
                    $nestedJson['originalOverview'] = $decoded['overview'];
                    return $nestedJson;
                }
            }
            
            // Return the decoded structure even if incomplete
            return $decoded;
        }

        // Fallback: try to extract JSON objects from the text
        if (preg_match('/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/s', $cleaned, $matches)) {
            $decoded = json_decode($matches[0], true);

            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                return $decoded;
            }
        }

        return null;
    }

    protected function isValidSessionStructure(array $data): bool
    {
        $technique = $data['technique'] ?? null;
        
        if ($technique === 'leitner') {
            return isset($data['cards']) || isset($data['flashcards']);
        }
        
        if ($technique === 'pomodoro') {
            return isset($data['phases']) || isset($data['sessions']);
        }
        
        return false;
    }

    protected function extractNestedJson(string $text): ?array
    {
        $text = trim($text);
        
        // Remove markdown code fences if present
        if (str_starts_with($text, '```')) {
            $text = preg_replace('/^```(?:json)?\s*/i', '', $text) ?? $text;
            $text = preg_replace('/\s*```$/s', '', $text) ?? $text;
            $text = trim($text);
        }
        
        // Try to decode the extracted text
        $decoded = json_decode($text, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            return $decoded;
        }
        
        return null;
    }
}