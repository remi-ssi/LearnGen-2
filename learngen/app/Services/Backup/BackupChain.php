<?php

namespace App\Services\Backup;

/**
 * Rebuilds the database contents from the latest Full backup plus (optionally) the latest
 * Differential backup made from it. Used by restores and by the disaster recovery tests.
 */
final class BackupChain
{
    /**
     * @return array<string, array{columns: list<string>, primary_key: list<string>, rows: list<list<mixed>>}>
     */
    public static function apply(BackupArchive $full, ?BackupArchive $diff = null): array
    {
        if ($full->type() !== 'full') {
            throw new BackupException('The first backup in a restore chain must be a Full backup.');
        }

        $tables = [];

        foreach ($full->tables as $name => $table) {
            $tables[$name] = ['columns' => $table['columns'], 'primary_key' => $table['primary_key'], 'rows' => $table['rows']];
        }

        if ($diff === null) {
            return $tables;
        }

        if ($diff->type() !== 'diff' || $diff->parentId() !== $full->id()) {
            throw new BackupException('This Differential backup was not made from this Full backup.');
        }

        foreach ($diff->manifest['dropped_tables'] ?? [] as $name) {
            unset($tables[$name]);
        }

        foreach ($diff->tables as $name => $table) {
            if ($table['mode'] === 'replace' || ! isset($tables[$name])) {
                $tables[$name] = ['columns' => $table['columns'], 'primary_key' => $table['primary_key'], 'rows' => $table['rows']];

                continue;
            }

            $keyPositions = BackupDumper::keyPositions($table['columns'], $table['primary_key']);
            $rows = [];

            foreach ($tables[$name]['rows'] as $row) {
                $rows[BackupArchive::rowKey($row, $keyPositions)] = $row;
            }

            foreach ($table['deleted'] as $keyValues) {
                unset($rows[BackupArchive::rowKey($keyValues, array_keys($keyValues))]);
            }

            foreach ($table['rows'] as $row) {
                $rows[BackupArchive::rowKey($row, $keyPositions)] = $row;
            }

            $tables[$name]['rows'] = array_values($rows);
        }

        return $tables;
    }
}
