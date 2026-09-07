<?php
$lines = file('storage/logs/laravel.log');
foreach(array_reverse($lines) as $line) {
    if(strpos($line, 'Gemini raw response') !== false) {
        $json = substr($line, strpos($line, '{'));
        $data = json_decode($json, true);
        echo $data['full_text'] ?? "Failed to decode full_text";
        echo "\n";
        break;
    }
}
