<?php
$lines = file('storage/logs/laravel.log');
foreach(array_reverse($lines) as $line) {
    if(strpos($line, 'Gemini raw response') !== false) {
        file_put_contents('raw.json', substr($line, strpos($line, '{')));
        break;
    }
}
