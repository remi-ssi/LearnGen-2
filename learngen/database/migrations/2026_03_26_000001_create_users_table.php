<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('users')) {
            Schema::create('users', function (Blueprint $table) {
                $table->id();
                $table->string('first_name', 100);
                $table->string('last_name', 100);
                $table->string('middle_name', 100)->nullable();
                $table->string('email')->unique();
                $table->timestamp('email_verified_at')->nullable();
                $table->string('password');
                $table->rememberToken();
                $table->timestamps();

                $table->index('email');
                $table->index(['last_name', 'first_name']);
            });

            return;
        }

        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'first_name')) {
                $table->string('first_name', 100)->nullable()->after('id');
            }

            if (! Schema::hasColumn('users', 'last_name')) {
                $table->string('last_name', 100)->nullable()->after('first_name');
            }

            if (! Schema::hasColumn('users', 'middle_name')) {
                $table->string('middle_name', 100)->nullable()->after('last_name');
            }
        });

        $users = DB::table('users')->select(['id', 'name', 'first_name', 'last_name'])->get();

        foreach ($users as $user) {
            $firstName = $user->first_name;
            $lastName = $user->last_name;

            if (! $firstName || ! $lastName) {
                $name = trim((string) ($user->name ?? ''));
                $parts = $name !== '' ? preg_split('/\s+/', $name) : [];

                $firstName = $firstName ?: ($parts[0] ?? 'User');
                $lastName = $lastName ?: (count($parts) > 1 ? $parts[count($parts) - 1] : 'User');
            }

            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                ]);
        }

        DB::statement("UPDATE users SET first_name = 'User' WHERE first_name IS NULL");
        DB::statement("UPDATE users SET last_name = 'User' WHERE last_name IS NULL");

        DB::statement('ALTER TABLE users ALTER COLUMN first_name SET NOT NULL');
        DB::statement('ALTER TABLE users ALTER COLUMN last_name SET NOT NULL');

        // Keep legacy name column for backward compatibility while new fields are in use.
        DB::statement('CREATE INDEX IF NOT EXISTS users_last_name_first_name_index ON users (last_name, first_name)');
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};