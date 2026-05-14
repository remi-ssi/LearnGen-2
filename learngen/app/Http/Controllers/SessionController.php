<?php
namespace App\Http\Controllers;

use App\Services\DocumentTextExtractor;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    protected DocumentTextExtractor $extractor;

    public function __construct(DocumentTextExtractor $extractor)
    {
        $this->extractor = $extractor;
    }

    public function generate(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'availableTime' => 'required|integer|min:10',
                'difficulty' => 'required|in:easy,medium,hard',
                'technique' => 'required|in:pomodoro,leitner',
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

            return response()->json([
                'message' => 'Text extracted successfully.',
                'data' => [
                    'title' => $validated['title'],
                    'availableTime' => $validated['availableTime'],
                    'difficulty' => $validated['difficulty'],
                    'technique' => $validated['technique'],
                    'extractedText' => $extractedText,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Failed to extract text from the uploaded file.',
                'errors' => [
                    'file' => [$e->getMessage()],
                ],
            ], 422);
        }
    }
}