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
        $text = strip_tags($text);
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

        $extension = strtolower($file->getClientOriginalExtension());
        $mimeType = $file->getMimeType();

        $allowedMimeTypes = [
            'pdf' => ['application/pdf'],
            'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
            'txt' => ['text/plain'],
        ];

        if (! array_key_exists($extension, $allowedMimeTypes)) {
            throw new Exception('Invalid file type. Only PDF, DOCX, TXT are supported.');
        }

        if (! in_array($mimeType, $allowedMimeTypes[$extension], true)) {
            throw new Exception('Invalid file type. File extension and MIME type must match.');
        }

        if ($extension === 'pdf' && ! $this->looksLikePdf($file->getRealPath() ?: '')) {
            throw new Exception('Invalid PDF file signature.');
        }

        if ($extension === 'docx' && ! $this->looksLikeDocx($file->getRealPath() ?: '')) {
            throw new Exception('Invalid DOCX file signature.');
        }

        if ($extension === 'txt' && $this->looksLikeBinary($file->getRealPath() ?: '')) {
            throw new Exception('TXT files must contain plain text only.');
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

    protected function looksLikePdf(string $path): bool
    {
        $handle = @fopen($path, 'rb'); //reads binary 

        if (! $handle) {
            return false;
        }

        $signature = fread($handle, 4) ?: ''; //read frist 4 bytes of file
        fclose($handle);

        return $signature === '%PDF'; 
    }

    protected function looksLikeDocx(string $path): bool
    {
        if (! class_exists(\ZipArchive::class)) { 
            return false;
        }

        $zip = new \ZipArchive(); //check if files is zip

        if ($zip->open($path) !== true) {
            return false;
        }

        $hasContentTypes = $zip->locateName('[Content_Types].xml') !== false;
        $hasDocument = $zip->locateName('word/document.xml') !== false;

        $zip->close();

        return $hasContentTypes && $hasDocument;
    }

    protected function looksLikeBinary(string $path): bool
    {
        $sample = @file_get_contents($path, false, null, 0, 2048); //reads 2048 bytes (2KB)

        if ($sample === false) {
            return true;
        }

        return str_contains($sample, "\0"); //null bytes (check if binary file)
    }
}
