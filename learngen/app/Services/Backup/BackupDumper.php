<?php

namespace App\Services\Backup;

use Carbon\CarbonInterface;
use Generator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Reads the database into a Full or Differential backup archive.
 *
 * Most LearnGen tables have no updated_at column, and deleted rows leave no trace, so a
 * Differential cannot rely on timestamps. Instead it compares a SHA-256 hash of every row
 * with the same row in the parent Full backup, which captures inserts, updates and deletes.
 */
final class BackupDumper
{
    /**
     * Tables to back up, alphabetically.
     *
     * @return list<string>
     */
    public function tables(): array
    {
        $excluded = config('backup.excluded_tables', []);
        $tables = Schema::getTableListing(Schema::getCurrentSchemaName(), false);

        return array_values(array_filter($tables, fn (string $table) => ! in_array($table, $excluded, true)));
    }

    public function full(string $backupId, CarbonInterface $createdAt): BackupArchive
    {
        $tables = [];

        foreach ($this->tables() as $table) {
            [$columns, $primaryKey] = $this->describe($table);

            $tables[$table] = [
                'mode' => 'full',
                'columns' => $columns,
                'primary_key' => $primaryKey,
                'rows' => iterator_to_array($this->rows($table, $columns, $primaryKey), false),
                'deleted' => [],
            ];
        }

        return new BackupArchive($this->manifest('full', $backupId, null, $createdAt, $tables, []), $tables);
    }

    public function diff(string $backupId, CarbonInterface $createdAt, BackupArchive $parent): BackupArchive
    {
        if ($parent->type() !== 'full') {
            throw new BackupException('A Differential backup must be based on a Full backup.');
        }

        $tables = [];

        foreach ($this->tables() as $table) {
            [$columns, $primaryKey] = $this->describe($table);
            $base = $parent->tables[$table] ?? null;

            // New table, changed columns or no primary key: store the whole table.
            if ($primaryKey === [] || $base === null || $base['columns'] !== $columns || $base['primary_key'] !== $primaryKey) {
                $tables[$table] = [
                    'mode' => 'replace',
                    'columns' => $columns,
                    'primary_key' => $primaryKey,
                    'rows' => iterator_to_array($this->rows($table, $columns, $primaryKey), false),
                    'deleted' => [],
                ];

                continue;
            }

            $keyPositions = self::keyPositions($columns, $primaryKey);

            $previous = [];
            foreach ($base['rows'] as $row) {
                $previous[BackupArchive::rowKey($row, $keyPositions)] = BackupArchive::rowHash($row);
            }

            $changed = [];
            foreach ($this->rows($table, $columns, $primaryKey) as $row) {
                $key = BackupArchive::rowKey($row, $keyPositions);

                if (($previous[$key] ?? null) !== BackupArchive::rowHash($row)) {
                    $changed[] = $row;
                }

                unset($previous[$key]);
            }

            // Whatever is left in $previous existed in the Full backup but is gone now.
            $deleted = array_map(
                fn (string $key) => json_decode($key, true, 512, JSON_THROW_ON_ERROR),
                array_map('strval', array_keys($previous)),
            );

            $tables[$table] = [
                'mode' => 'diff',
                'columns' => $columns,
                'primary_key' => $primaryKey,
                'rows' => $changed,
                'deleted' => $deleted,
            ];
        }

        $dropped = array_values(array_diff(array_keys($parent->tables), array_keys($tables)));

        return new BackupArchive($this->manifest('diff', $backupId, $parent->id(), $createdAt, $tables, $dropped), $tables);
    }

    /**
     * @param  list<string>  $columns
     * @param  list<string>  $primaryKey
     * @return list<int>
     */
    public static function keyPositions(array $columns, array $primaryKey): array
    {
        return array_map(fn (string $column) => (int) array_search($column, $columns, true), $primaryKey);
    }

    /**
     * @return array{0: list<string>, 1: list<string>}
     */
    private function describe(string $table): array
    {
        $columns = Schema::getColumnListing($table);
        $primaryKey = [];

        foreach (Schema::getIndexes($table) as $index) {
            if ($index['primary'] ?? false) {
                $primaryKey = array_values($index['columns']);
                break;
            }
        }

        return [$columns, $primaryKey];
    }

    /**
     * @param  list<string>  $columns
     * @param  list<string>  $primaryKey
     * @return Generator<int, list<mixed>>
     */
    private function rows(string $table, array $columns, array $primaryKey): Generator
    {
        $query = DB::table($table)->select($columns);

        foreach ($primaryKey as $column) {
            $query->orderBy($column);
        }

        foreach ($query->cursor() as $record) {
            $row = [];

            foreach ($columns as $column) {
                $value = $record->{$column};

                if (is_resource($value)) {
                    throw new BackupException("Binary column {$table}.{$column} is not supported by the backup format.");
                }

                $row[] = $value;
            }

            yield $row;
        }
    }

    /**
     * @param  array<string, array<string, mixed>>  $tables
     * @param  list<string>  $dropped
     * @return array<string, mixed>
     */
    private function manifest(string $type, string $backupId, ?string $parentId, CarbonInterface $createdAt, array $tables, array $dropped): array
    {
        $summary = [];

        foreach ($tables as $name => $table) {
            $summary[$name] = [
                'mode' => $table['mode'],
                'columns' => count($table['columns']),
                'rows' => count($table['rows']),
                'deleted' => count($table['deleted']),
            ];
        }

        return [
            'format' => BackupArchive::FORMAT,
            'type' => $type,
            'backup_id' => bin2hex($backupId),
            'parent_id' => $parentId,
            'created_at' => $createdAt->copy()->utc()->toIso8601String(),
            'app' => config('app.name'),
            'database' => DB::connection()->getDriverName(),
            'migration' => Schema::hasTable('migrations')
                ? DB::table('migrations')->orderByDesc('id')->value('migration')
                : null,
            'tables' => $summary,
            'dropped_tables' => $dropped,
        ];
    }
}
