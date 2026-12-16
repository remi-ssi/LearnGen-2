<?php

/*
|--------------------------------------------------------------------------
| Field-level encryption of student data (Chapter 4.2, Layer 1)
|--------------------------------------------------------------------------
|
| Text extracted from uploaded notes and the content of study sessions are
| encrypted with AES-256-GCM before they are written to the database, so they
| stay encrypted inside every backup as well.
|
*/

return [

    // 32 random bytes, base64-encoded (an optional "base64:" prefix is allowed).
    // Generate one with: php -r "echo base64_encode(random_bytes(32)), PHP_EOL;"
    'key' => env('DATA_ENCRYPTION_KEY'),

    // The key in use before the last rotation, so existing values can still be read
    // until `php artisan data:encrypt-fields` re-encrypts them with the new key.
    'previous_key' => env('DATA_ENCRYPTION_KEY_PREVIOUS'),

    // Encrypted columns, by table: [primary key, [columns]].
    'fields' => [
        'extracted_contents' => ['content_id', ['extracted_text']],
        'pomodoro' => ['session_id', ['session_data']],
        'leitner' => ['session_id', ['session_data']],
        'flashcards' => ['card_id', ['front', 'back']],
        'session_generation_jobs' => ['id', ['topic_description', 'validated_data', 'result_data']],
    ],

];
