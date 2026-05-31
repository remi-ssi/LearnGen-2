<?php
namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\PdfToText\Pdf;
use PhpOffice\PhpWord\IOFactory;
use Smalot\PdfParser\Parser as PdfParser;
use Exception;

class DocumentTextExtractor
{
    protected string $disk = 'local';
    /**
    * Extract text from an uploaded PDF/DOCX/TXT file.
    *
    * @throws Exception
    */

    public function extract(UploadedFile $file): string
    {
        // Revalidate file on the service layer for safety.
        $this->validateFile($file);

        $tempName = 'temp_' . uniqid() . '.' . $file->getClientOriginalExtension();
        
        try {
            $path = $file->storeAs('temp', $tempName, $this->disk);
            $fullPath = Storage::disk($this->disk)->path($path);

            $extension = strtolower($file->getClientOriginalExtension());

            $text = match ($extension) {
                'pdf' => $this->extractFromPdf($fullPath),
                'docx' => $this->extractFromDocx($fullPath),
                'txt' => $this->extractFromTxt($fullPath),
                default => throw new Exception('Unsupported file type.'),
            };

            Storage::disk($this->disk)->delete($path);


            return $this->cleanText($text);
        } catch (Exception $e) {
            if (isset($path)) {
                Storage::disk($this->disk)->delete($path);
            }
            throw new Exception('Failed to extract text: ' . $e->getMessage());
        }
    }

    protected function cleanText(string $text):string
    {
        $text =  html_entity_decode($text, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = preg_replace('/\s+/u', ' ', $text); //multiple space to single space
        $text = preg_replace('/\n\s*\n/', "\n\n", $text); //paragraph breaks

        $text = preg_replace('/\f/', "\n", $text); //form feeds
        $text = preg_replace('/[\x00-\x1F\x7F]/u', '', $text);

        $text = trim($text);

        return $text;
    }


    protected function validateFile(UploadedFile $file): void
    {
        $allowedMimeTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
        ];

        if (!in_array($file->getMimeType(), $allowedMimeTypes, true)) {
            throw new Exception('Invalid file type. Only PDF, DOCX, TXT are supported.');
        }

        if ($file->getSize() > 10 * 1024 * 1024) {
            throw new Exception('File exceeds 10MB limit.');
        }
    }



    protected function extractFromPdf(string $path): string
    {
        try {
            return Pdf::getText($path);
        } catch (Exception $e) {
            $message = strtolower($e->getMessage());

            // On Windows/dev environments, pdftotext binary may be unavailable.
            if (str_contains($message, 'required binary was not found') || str_contains($message, 'not executable')) {
                $parser = new PdfParser();
                $pdf = $parser->parseFile($path);

                return $pdf->getText();
            }

            throw $e;
        }
    }

    protected function extractFromDocx(string $path): string
    {
        $phpWord = IOFactory::load($path);
        $text = '';

        foreach ($phpWord->getSections() as $section) {
            foreach ($section->getElements() as $element) {
                $text .= $this->extractTextFromElement($element);
            }
        }

        return $text;
    }

    protected function extractTextFromElement($element): string
    {
        $text = '';

        if (method_exists($element, 'getText')) {
            $result = $element->getText();

            if (is_string($result)) {
                $text .= $result . "\n";
            } elseif (is_object($result)) {
                $text .= $this->extractTextFromElement($result);
            } elseif (is_array($result)) {
                foreach ($result as $item) {
                    $text .= $this->extractTextFromElement($item);
                }
            }
        }

        if (method_exists($element, 'getElements')) {
            foreach ($element->getElements() as $child) {
                $text .= $this->extractTextFromElement($child);
            }
        }

        return $text;
    }

    protected function extractFromTxt(string $path): string
    {
        return file_get_contents($path) ?? '';
    }
}
