<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class GeminiService
{
    public function generateStudySession(array $input): array
    {
        $apiKey = config('services.gemini.api_key');
        $model = config('services.gemini.model', 'gemini-1.5-flash');

        if (!$apiKey) {
            throw new RuntimeException('Gemini API key is not configured.');
        }

        $prompt = $this->buildPrompt($input);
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
            throw new RuntimeException($response->json('error.message') ?? 'Gemini request failed.');
        }

        $text = data_get($response->json(), 'candidates.0.content.parts.0.text', '');

        return [
            'raw' => $response->json(),
            'text' => $text,
        ];
    }

    protected function buildPrompt(array $input): string
    {
        $title = $input['title'] ?? 'Untitled session';
        $availableTime = $input['availableTime'] ?? '';
        $difficulty = $input['difficulty'] ?? 'medium';
        $technique = $input['technique'] ?? 'pomodoro';
        $extractedText = trim((string) ($input['extractedText'] ?? ''));

        return <<<PROMPT

You are an expert study coach.

Create a practical study session plan based on this material and session settings.

Session title: {$title}
Available time: {$availableTime} minutes
Difficulty: {$difficulty}
Study technique: {$technique}

Source material:
{$extractedText}

Return a concise, structured study plan with:
- a session overview
- 3 to 5 actionable study steps
- key concepts to focus on
- a short reflection task

Keep the response helpful and easy to follow. Strictly return a JSON format in response.
PROMPT;
    }
}