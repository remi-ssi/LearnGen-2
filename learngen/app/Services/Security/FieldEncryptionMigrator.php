<?php

namespace App\Services\Security;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Encrypts existing rows (plaintext, or encrypted with the previous key) with the
 * current DATA_ENCRYPTION_KEY, and can decrypt them again for a rollback.
 */
final class FieldEncryptionMigrator
{
    public function __construct(private readonly FieldCipher $cipher) {}

    /**
     * @param  array<string, array{0: string, 1: list<string>}>  $fields  table => [primary key, columns]
     * @return array<string, int> rows changed per table
     */
    public function encrypt(array $fields, bool $dryRun = false): array
    {
        return $this->walk($fields, $dryRun, fn (?string $value) => $this->cipher->reencrypt($value));
    }

    /**
     * @param  array<string, array{0: string, 1: list<string>}>  $fields
     * @return array<string, int>
     */
    public function decrypt(array $fields): array
    {
        return $this->walk($fields, false, fn (?string $value) => FieldCipher::isEncrypted($value) ? $this->cipher->decrypt($value) : null);
    }

    /**
     * @param  array<string, array{0: string, 1: list<string>}>  $fields
     * @param  callable(?string): ?string  $transform  returns the new value, or null for no change
     * @return array<string, int>
     */
    private function walk(array $fields, bool $dryRun, callable $transform): array
    {
        $changed = [];

        foreach ($fields as $table => [$key, $columns]) {
            $changed[$table] = 0;

            if (! Schema::hasTable($table)) {
                continue;
            }

            DB::table($table)
                ->select([$key, ...$columns])
                ->orderBy($key)
                ->chunkById(200, function ($rows) use ($table, $key, $columns, $dryRun, $transform, &$changed): void {
                    foreach ($rows as $row) {
                        $updates = [];

                        foreach ($columns as $column) {
                            $new = $transform($row->{$column});

                            if ($new !== null) {
                                $updates[$column] = $new;
                            }
                        }

                        if ($updates !== []) {
                            $changed[$table]++;

                            if (! $dryRun) {
                                DB::table($table)->where($key, $row->{$key})->update($updates);
                            }
                        }
                    }
                }, $key);
        }

        return $changed;
    }
}
