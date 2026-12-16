<?php

namespace App\Services\Backup;

use JsonException;

/**
 * The decrypted content of a backup.
 *
 * Plaintext layout (gzip-compressed before encryption):
 *   line 1: manifest JSON (type, IDs, per-table summary, SHA-256 of the data)
 *   rest  : tables JSON
 *
 * Each table is stored as:
 *   mode        "full" (every row), "diff" (changed rows + deleted keys) or "replace" (every row,
 *               used in a Differential when a table is new or its columns changed)
 *   columns     column names, in order
 *   primary_key primary key column names (empty if the table has none)
 *   rows        list of rows, each a list of values in column order
 *   deleted     list of primary key values removed since the parent Full backup ("diff" only)
 */
final class BackupArchive
{
    public const FORMAT = 'learngen-backup/1';

    private const JSON_FLAGS = JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION;

    /**
     * @param  array<string, mixed>  $manifest
     * @param  array<string, array{mode: string, columns: list<string>, primary_key: list<string>, rows: list<list<mixed>>, deleted: list<list<mixed>>}>  $tables
     */
    public function __construct(
        public readonly array $manifest,
        public readonly array $tables,
    ) {}

    public function type(): string
    {
        return (string) ($this->manifest['type'] ?? '');
    }

    public function id(): string
    {
        return (string) ($this->manifest['backup_id'] ?? '');
    }

    public function parentId(): ?string
    {
        return $this->manifest['parent_id'] ?? null;
    }

    public function toPlaintext(): string
    {
        $tablesJson = json_encode((object) $this->tables, self::JSON_FLAGS);
        $manifest = $this->manifest;
        $manifest['data_sha256'] = hash('sha256', $tablesJson);

        $compressed = gzencode(json_encode($manifest, self::JSON_FLAGS)."\n".$tablesJson, 6);

        if ($compressed === false) {
            throw new BackupException('Backup compression failed.');
        }

        return $compressed;
    }

    /**
     * Decompress and parse a decrypted backup, checking the SHA-256 hash of its data.
     */
    public static function fromPlaintext(string $plaintext): self
    {
        $raw = @gzdecode($plaintext);

        if ($raw === false) {
            throw new BackupException('The backup could not be decompressed.');
        }

        $newline = strpos($raw, "\n");

        if ($newline === false) {
            throw new BackupException('The backup has no manifest.');
        }

        $tablesJson = substr($raw, $newline + 1);

        try {
            $manifest = json_decode(substr($raw, 0, $newline), true, 64, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new BackupException('The backup manifest is not valid JSON.');
        }

        if (! is_array($manifest) || ! hash_equals((string) ($manifest['data_sha256'] ?? ''), hash('sha256', $tablesJson))) {
            throw new BackupException('The SHA-256 hash of the backup data does not match its manifest.');
        }

        try {
            $tables = json_decode($tablesJson, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new BackupException('The backup data is not valid JSON.');
        }

        return new self($manifest, is_array($tables) ? $tables : []);
    }

    /**
     * A stable identity for a row: its primary key values.
     *
     * @param  list<mixed>  $row
     * @param  list<int>  $keyPositions
     */
    public static function rowKey(array $row, array $keyPositions): string
    {
        return json_encode(array_map(fn (int $i) => $row[$i], $keyPositions), self::JSON_FLAGS);
    }

    /**
     * A fingerprint of a row's content, used to detect changes since the parent Full backup.
     *
     * @param  list<mixed>  $row
     */
    public static function rowHash(array $row): string
    {
        return hash('sha256', json_encode($row, self::JSON_FLAGS));
    }
}
