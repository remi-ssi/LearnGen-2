<?php

/*
|--------------------------------------------------------------------------
| Encrypted database backups (Chapter 4.2)
|--------------------------------------------------------------------------
|
| Weekly Full and daily Differential backups of the PostgreSQL database,
| each compressed and encrypted into one AES-256-GCM ".lgbk" file.
|
*/

return [

    // Layer 2 key: 32 random bytes, base64-encoded (an optional "base64:" prefix is allowed).
    // Generate one with: php -r "echo base64_encode(random_bytes(32)), PHP_EOL;"
    'key' => env('BACKUP_ENCRYPTION_KEY'),

    // The key in use before the last rotation (Chapter 4.6), so older backups still decrypt.
    'previous_key' => env('BACKUP_ENCRYPTION_KEY_PREVIOUS'),

    // Filesystem disk the backups are stored on. "backups" is the private Backblaze B2 bucket
    // (see config/filesystems.php). "local" keeps them in storage/app/private.
    'disk' => env('BACKUP_DISK', 'local'),

    // Folder inside the disk.
    'directory' => env('BACKUP_DIRECTORY', 'backups'),

    // The schedule is defined in Philippine time: a Full backup on Sunday, Differentials otherwise.
    'timezone' => 'Asia/Manila',
    'full_backup_day' => 0, // 0 = Sunday

    // In "auto" mode a Full backup is also made when the latest Full is older than this.
    'max_full_age_days' => 7,

    // Backups newer than this are kept. Older Full backups are still kept while a kept
    // Differential depends on them, and the newest Full backup is never deleted.
    'retention_days' => (int) env('BACKUP_RETENTION_DAYS', 60),

    // Short-lived tables that are rebuilt on their own and are not worth restoring.
    'excluded_tables' => ['cache', 'cache_locks', 'jobs', 'job_batches', 'sessions'],

    // The integrity check fails if any of these tables is missing from a backup.
    'required_tables' => ['migrations', 'users', 'materials', 'study_sessions', 'flashcards'],

];
