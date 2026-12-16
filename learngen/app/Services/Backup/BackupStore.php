<?php

namespace App\Services\Backup;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;

/**
 * Where encrypted backups live: the private B2 bucket in production, local storage otherwise.
 *
 * File names carry the type, the UTC time and the Backup ID, for example
 * backup-full-2026-12-19_180002_<32 hex characters>.lgbk
 */
final class BackupStore
{
    private const PATTERN = '/^backup-(full|diff)-(\d{4}-\d{2}-\d{2}_\d{6})_([0-9a-f]{32})\.lgbk$/';

    public static function fileName(string $type, CarbonInterface $createdAt, string $hexId): string
    {
        return sprintf('backup-%s-%s_%s.lgbk', $type, $createdAt->copy()->utc()->format('Y-m-d_His'), $hexId);
    }

    public function disk(): Filesystem
    {
        return Storage::disk(config('backup.disk'));
    }

    /**
     * Every backup in storage, oldest first.
     *
     * @return list<array{name: string, type: string, created_at: CarbonImmutable, id: string}>
     */
    public function all(): array
    {
        $entries = [];

        foreach ($this->disk()->files($this->directory()) as $path) {
            $name = basename($path);

            if (! preg_match(self::PATTERN, $name, $match)) {
                continue;
            }

            $entries[] = [
                'name' => $name,
                'type' => $match[1],
                'created_at' => CarbonImmutable::createFromFormat('Y-m-d_His', $match[2], 'UTC'),
                'id' => $match[3],
            ];
        }

        usort($entries, fn (array $a, array $b) => [$a['created_at'], $a['name']] <=> [$b['created_at'], $b['name']]);

        return $entries;
    }

    /**
     * @return array{name: string, type: string, created_at: CarbonImmutable, id: string}|null
     */
    public function latestFull(): ?array
    {
        $fulls = array_filter($this->all(), fn (array $entry) => $entry['type'] === 'full');

        return $fulls === [] ? null : end($fulls);
    }

    public function get(string $name): string
    {
        $contents = $this->disk()->get($this->path($name));

        if ($contents === null) {
            throw new BackupException("Backup {$name} was not found in the backup storage.");
        }

        return $contents;
    }

    public function put(string $name, string $contents): void
    {
        $path = $this->path($name);

        if (! $this->disk()->put($path, $contents) || (int) $this->disk()->size($path) !== strlen($contents)) {
            throw new BackupException("Backup {$name} could not be saved to the backup storage.");
        }
    }

    public function delete(string $name): void
    {
        $this->disk()->delete($this->path($name));
    }

    private function directory(): string
    {
        return trim((string) config('backup.directory'), '/');
    }

    private function path(string $name): string
    {
        if (basename($name) !== $name) {
            throw new BackupException('A backup name cannot contain a folder.');
        }

        return $this->directory() === '' ? $name : $this->directory().'/'.$name;
    }
}
