<?php

namespace App\Jobs;

use App\Services\Security\FieldCipher;
use App\Services\StudySessionService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\UploadedFile;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

// ShouldBeEncrypted: the queued payload holds the student's topic description, and failed
// jobs are kept in failed_jobs (which is backed up), so the payload is encrypted too.
class GenerateStudySession implements ShouldBeEncrypted, ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $timeout = 300; // 5 minutes for Gemini API calls
    public int $tries = 3;     // Retry up to 3 times if it fails

    protected string $jobId;
    protected array $validatedData;
    protected ?string $filePath;
    protected int $userId;
    protected string $inputMode;

    public function __construct(string $jobId, array $validatedData, ?string $filePath, int $userId, string $inputMode = 'file')
    {
        $this->jobId = $jobId;
        $this->validatedData = $validatedData;
        $this->filePath = $filePath;
        $this->userId = $userId;
        $this->inputMode = $inputMode;
    }

    public function handle(StudySessionService $studySessionService, FieldCipher $cipher): void
    {
        // Mark as processing
        $this->updateStatus('processing');

        try {
            if ($this->inputMode === 'topic') {
                $dbResult = $studySessionService->generateFromTopic($this->validatedData, $this->userId);
            } else {
                $tempFilePath = $this->getTempFile();
                $uploadedFile = new UploadedFile(
                    $tempFilePath,
                    basename($tempFilePath),
                    mime_content_type($tempFilePath),
                    null,
                    true // mark as test so move_uploaded_file isn't needed
                );

                $dbResult = $studySessionService->generate($this->validatedData, $uploadedFile, $this->userId);
            }
            
            $dbResult['redirectUrl'] = route(
                $this->validatedData['technique'] === 'pomodoro' ? 'sessions.pomodoro.show' : 'sessions.leitner.show',
                ['session' => $dbResult['session_id']]
            );

            // Mark job as completed with the result data
            DB::table('session_generation_jobs')
                ->where('id', $this->jobId)
                ->update([
                    'status'      => 'completed',
                    'result_data' => $cipher->encryptJson($dbResult),
                    'updated_at'  => now(),
                ]);
        } catch (\Throwable $e) {
            $isFinalAttempt = $this->attempts() >= $this->tries;

            Log::error('Session Generation Job Failed', [
                'job_id' => $this->jobId,
                'error'  => $e->getMessage(),
                'attempt' => $this->attempts(),
                'will_retry' => ! $isFinalAttempt,
                'trace'  => $e->getTraceAsString(),
            ]);

            if ($isFinalAttempt) {
                DB::table('session_generation_jobs')
                    ->where('id', $this->jobId)
                    ->update([
                        'status'         => 'failed',
                        'error_message'  => $e->getMessage(),
                        'updated_at'     => now(),
                    ]);
            }

            // Re-throw so the queue worker knows this job failed
            throw $e;
        } finally {
            if ($this->inputMode === 'file' && (! isset($e) || $this->attempts() >= $this->tries)) {
                $tempFile = $this->getTempFile();
                if ($tempFile && file_exists($tempFile)) {
                    @unlink($tempFile);
                }
            }
        }
    }

    protected function getTempFile(): string
    {
        return Storage::disk('local')->path($this->filePath);
    }

    protected function updateStatus(string $status): void
    {
        DB::table('session_generation_jobs')
            ->where('id', $this->jobId)
            ->update([
                'status'     => $status,
                'updated_at' => now(),
            ]);
    }

}
