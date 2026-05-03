<?php
namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\PdfToText\Pdf;
use PhpOffice\PhpWord\IOFactory;
use Exception;


class DocumentTextExtractor 
{
    protected string $disk = 'local';
    /**Extracts text from uploaded file
    *
    * @throws Exception
    */

    public function extract(UploadedFile $file):string
    {
        //revalidate file
        $this->validateFile($file);

        //generate temporary file name
        $tempName= 'temp_' . uniqid() . '.' . $file->getClientOriginalExtension();
        $tempPath = 'temp/' . $tempName;
        
        try {
            //store file temporarily in storage/app/temp/
            $path = $file ->storeAs('temp', $tempName, $this->disk);
            $fullPath = Storage::disk($this->disk)->path($path);

            $extension = strtolower($file->getClientOriginalExtension());

           $text = match ($extension) {
            'pdf' => $this->extractFromPdf($fullPath),
            'docx' => $this->extractFromDocx($fullPath),
            'txt' => $this->extractFromTxt($fullPath),
            default => throw new Exception('Unsupported file type.'),
           };
            Storage::disk($this->disk)->delete($path);
            return trim(preg_replace('/\s+/', ' ', $text));

        } catch (Exception $e) {
            if (isset($path)) {
                Storage::disk($this->disk)->delete($path);
            }
            throw new Exception('Failed to extract text '. $e->getMessage());
        }
    }

    protected function validateFile(UploadedFile $file):void
    {
        $allowedMineTypes = [
            'apllication/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
        ];

        if (!in_array($file->getMimetype(), $allowedMineTypes)){
            throw new Exception('Invalid file type. Only PDF, DOCX, TXT');
        }

        if ($file->getSize() > 10 *1024*1024) {
            throw new Exception('File exceeds 10MB limit');
        }
    }


    protected function extractFromPdf(string $path):string
    {
        return Pdf::getText($path);
    }

    protected function extractFromDocx(string $path):string
    {
        $phpWord = IOFactory::load($path);
        $text='';

        foreach($phpWord->getSections() as $section) {
            foreach($section->getElements() as $element) {
                if(method_exists($element, 'getText')){
                    $text .= $element->getText() . "\n";
                } else if (method_exists($element, 'getElements')){
                    foreach($element->getelements() as $child) {
                        if(method_exists($child, 'getText')){
                            $text .= $child->getText()."\n";
                        }
                    }
                }
            }
        }

        return $text;
    }


    protected function extractFromTxt(string $path):string 
    {
        return file_get_contents($path) ?? '';
    }
}
?>