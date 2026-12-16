<?php

namespace App\Services\Backup;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Throwable;

/**
 * Loads a Full backup, plus optionally the Differential backup made from it, back into the
 * database (Chapter 4.5).
 *
 * plan() decrypts and checks both files and compares every table with the database, without
 * writing anything: this is the dry run. restore() then replaces the contents of every table
 * in the backup inside one transaction, so a failure part-way leaves the database unchanged.
 *
 * The database must already have the same schema as the backup (run the migrations first).
 * The migrations table itself is never overwritten, so the database keeps its own record of
 * which migrations have run.
 */
final class BackupRestorer
{
    /** Tables that are never written by a restore. */
    private const SKIPPED_TABLES = ['migrations'];

    public function __construct(private readonly BackupVerifier $verifier) {}

    /**
     * Decrypt, verify and combine the backups, and check them against the database.
     *
     * @return array{
     *     full: BackupArchive,
     *     diff: BackupArchive|null,
     *     tables: array<string, array{columns: list<string>, primary_key: list<string>, rows: list<list<mixed>>}>,
     *     order: list<string>,
     *     summary: list<array{table: string, current: int, restored: int}>,
     *     untouched: list<string>,
     *     warnings: list<string>,
     * }
     */
    public function plan(string $fullFile, ?string $diffFile = null): array
    {
        $full = $this->verifier->verify($fullFile)['archive'];
        $diff = $diffFile === null ? null : $this->verifier->verify($diffFile)['archive'];

        if ($full->type() !== 'full') {
            throw new BackupException('The --full file is a Differential backup. Pass the Full backup it was made from.');
        }

        if ($diff !== null && $diff->type() !== 'diff') {
            throw new BackupException('The --diff file is a Full backup, not a Differential backup.');
        }

        $tables = BackupChain::apply($full, $diff);

        foreach (self::SKIPPED_TABLES as $skipped) {
            unset($tables[$skipped]);
        }

        $excluded = config('backup.excluded_tables', []);
        $databaseTables = Schema::getTableListing(Schema::getCurrentSchemaName(), false);

        foreach ($tables as $name => $table) {
            if (! in_array($name, $databaseTables, true)) {
                throw new BackupException("Table {$name} is in the backup but not in the database. Run the migrations first.");
            }

            $columns = Schema::getColumnListing($name);
            $missing = array_diff($table['columns'], $columns);
            $extra = array_diff($columns, $table['columns']);

            if ($missing !== [] || $extra !== []) {
                throw new BackupException(sprintf(
                    'Table %s has different columns in the backup and in the database (only in the backup: %s; only in the database: %s). Restore into a database migrated to the same version as the backup.',
                    $name,
                    $missing === [] ? 'none' : implode(', ', $missing),
                    $extra === [] ? 'none' : implode(', ', $extra),
                ));
            }
        }

        $warnings = [];
        $backupMigration = ($diff ?? $full)->manifest['migration'] ?? null;
        $databaseMigration = Schema::hasTable('migrations')
            ? DB::table('migrations')->orderByDesc('id')->value('migration')
            : null;

        if ($backupMigration !== $databaseMigration) {
            $warnings[] = sprintf(
                'The backup was made at migration %s, but the database is at %s. Every table still has matching columns, so the restore can continue.',
                $backupMigration ?? '(none)',
                $databaseMigration ?? '(none)',
            );
        }

        $untouched = array_values(array_diff(
            $databaseTables,
            array_keys($tables),
            $excluded,
            self::SKIPPED_TABLES,
        ));
        sort($untouched);

        $order = $this->insertOrder(array_keys($tables));
        $summary = [];

        foreach ($order as $name) {
            $summary[] = [
                'table' => $name,
                'current' => DB::table($name)->count(),
                'restored' => count($tables[$name]['rows']),
            ];
        }

        return [
            'full' => $full,
            'diff' => $diff,
            'tables' => $tables,
            'order' => $order,
            'summary' => $summary,
            'untouched' => $untouched,
            'warnings' => $warnings,
        ];
    }

    /**
     * Replace the contents of every table in the plan. All or nothing.
     *
     * @param  array{tables: array<string, array{columns: list<string>, rows: list<list<mixed>>}>, order: list<string>}  $plan
     * @return array<string, int> rows in each table after the restore
     */
    public function restore(array $plan): array
    {
        $tables = $plan['tables'];
        $order = $plan['order'];

        try {
            DB::transaction(function () use ($tables, $order) {
                // Children first, so no row is left pointing at a deleted parent.
                foreach (array_reverse($order) as $name) {
                    DB::table($name)->delete();
                }

                // Parents first, so every foreign key already has its row.
                foreach ($order as $name) {
                    $columns = $tables[$name]['columns'];
                    $chunkSize = max(1, min(500, intdiv(60000, max(1, count($columns)))));

                    foreach (array_chunk($tables[$name]['rows'], $chunkSize) as $chunk) {
                        DB::table($name)->insert(array_map(
                            fn (array $row) => array_combine($columns, $row),
                            $chunk,
                        ));
                    }
                }

                $this->resetSequences($order);
            });
        } catch (BackupException $e) {
            throw $e;
        } catch (Throwable $e) {
            throw new BackupException('The restore was rolled back, and the database is unchanged: '.$e->getMessage(), 0, $e);
        }

        $counts = [];

        foreach ($order as $name) {
            $counts[$name] = DB::table($name)->count();

            if ($counts[$name] !== count($tables[$name]['rows'])) {
                throw new BackupException("Table {$name} has {$counts[$name]} rows after the restore, but the backup has ".count($tables[$name]['rows']).'.');
            }
        }

        return $counts;
    }

    /**
     * Sort tables so that every table comes after the tables its foreign keys point to.
     *
     * @param  list<string>  $names
     * @return list<string>
     */
    private function insertOrder(array $names): array
    {
        sort($names);
        $parents = [];

        foreach ($names as $name) {
            $parents[$name] = [];

            foreach (Schema::getForeignKeys($name) as $foreignKey) {
                $parent = $foreignKey['foreign_table'];

                if ($parent !== $name && in_array($parent, $names, true)) {
                    $parents[$name][] = $parent;
                }
            }
        }

        $order = [];

        while ($parents !== []) {
            $ready = array_keys(array_filter($parents, fn (array $p) => array_diff($p, $order) === []));

            if ($ready === []) {
                $tables = implode(', ', array_keys($parents));

                throw new BackupException("The foreign keys between these tables form a loop, so they cannot be restored in order: {$tables}.");
            }

            foreach ($ready as $name) {
                $order[] = $name;
                unset($parents[$name]);
            }
        }

        return $order;
    }

    /**
     * After rows are inserted with their original IDs, move each PostgreSQL ID sequence past
     * the highest ID, so the next new row does not collide with a restored one.
     *
     * @param  list<string>  $tables
     */
    private function resetSequences(array $tables): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        foreach ($tables as $table) {
            foreach (Schema::getColumns($table) as $column) {
                if (! ($column['auto_increment'] ?? false)) {
                    continue;
                }

                $sequence = DB::selectOne('select pg_get_serial_sequence(?, ?) as name', [$table, $column['name']])->name ?? null;

                if ($sequence === null) {
                    continue;
                }

                $wrappedTable = DB::getQueryGrammar()->wrapTable($table);
                $wrappedColumn = DB::getQueryGrammar()->wrap($column['name']);

                DB::statement(
                    "select setval(?, coalesce((select max({$wrappedColumn}) from {$wrappedTable}), 0) + 1, false)",
                    [$sequence],
                );
            }
        }
    }
}
