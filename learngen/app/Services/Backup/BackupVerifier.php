<?php

namespace App\Services\Backup;

/**
 * Integrity check run right after every backup is created (Chapter 4.2), and by backup:verify.
 *
 * Confirms the GCM authentication tag (the file was not altered), the SHA-256 hash of the
 * data, that the Backup ID in the header matches the manifest, the table structure, and the
 * row count of every table.
 */
final class BackupVerifier
{
    public function __construct(private readonly BackupCipher $cipher) {}

    /**
     * @return array{archive: BackupArchive, key: string, size: int, sha256: string, tables: int, rows: int}
     */
    public function verify(string $file): array
    {
        $decrypted = $this->cipher->decrypt($file);
        $archive = BackupArchive::fromPlaintext($decrypted['plaintext']);

        if (($archive->manifest['format'] ?? null) !== BackupArchive::FORMAT) {
            throw new BackupException('Unknown backup format.');
        }

        if (! in_array($archive->type(), ['full', 'diff'], true)) {
            throw new BackupException('Unknown backup type.');
        }

        if (! hash_equals(bin2hex($decrypted['backup_id']), $archive->id())) {
            throw new BackupException('The Backup ID in the file header does not match the manifest.');
        }

        if ($archive->type() === 'diff' && blank($archive->parentId())) {
            throw new BackupException('The Differential backup does not name its Full backup.');
        }

        $summary = $archive->manifest['tables'] ?? [];
        $names = array_keys($archive->tables);
        $summaryNames = array_keys($summary);
        sort($names);
        sort($summaryNames);

        if ($names !== $summaryNames) {
            throw new BackupException('The manifest and the backup data list different tables.');
        }

        $allowedModes = $archive->type() === 'full' ? ['full'] : ['diff', 'replace'];
        $rows = 0;

        foreach ($archive->tables as $name => $table) {
            $columns = $table['columns'] ?? [];
            $columnCount = count($columns);

            if (! in_array($table['mode'] ?? null, $allowedModes, true)
                || $columnCount === 0
                || array_diff($table['primary_key'] ?? [], $columns) !== []
                || ($summary[$name]['columns'] ?? null) !== $columnCount) {
                throw new BackupException("Table {$name} does not have the expected structure.");
            }

            foreach ($table['rows'] ?? [] as $row) {
                if (! is_array($row) || count($row) !== $columnCount) {
                    throw new BackupException("A row in table {$name} does not match its columns.");
                }
            }

            if (count($table['rows'] ?? []) !== ($summary[$name]['rows'] ?? null)
                || count($table['deleted'] ?? []) !== ($summary[$name]['deleted'] ?? null)) {
                throw new BackupException("The row count of table {$name} does not match the manifest.");
            }

            $rows += count($table['rows']);
        }

        foreach (config('backup.required_tables', []) as $required) {
            if (! isset($archive->tables[$required])) {
                throw new BackupException("Required table {$required} is missing from the backup.");
            }
        }

        return [
            'archive' => $archive,
            'key' => $decrypted['key'],
            'size' => strlen($file),
            'sha256' => hash('sha256', $file),
            'tables' => count($archive->tables),
            'rows' => $rows,
        ];
    }
}
