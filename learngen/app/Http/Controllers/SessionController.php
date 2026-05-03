<?php
namespace App\Http\Controllers;

use App\Services\DocumentTextExtractor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SessionController extends Controller
{
    protected DocumentTextExtractor $extractor;

    public function __construct (DocumentTextExtractor $extractor)
    {
        $this -> extractor = $extractor;
    }

    public function generate (Request $request){
        $request->validate([
            'title' => 'required|string|max:255',
            'availableTime' => 'required|integer|min:10',
            'difficulty' => 'required|in:easy,medium,hard',
            'technique' => 'required|in:pomodoro,feynman',
            'file' => 'required|file|max:10240|mimes:pdf,docx,txt',
        ]);

        try {
            $extractedText = $this->extractor->extract($request->file('file'));
            return back() ->with('success', 'text extracted successfuly. Processing Session');
        } catch (\Exception $e){
            return back()->with('error', $e->getMessage());
        }
    }
}

?>