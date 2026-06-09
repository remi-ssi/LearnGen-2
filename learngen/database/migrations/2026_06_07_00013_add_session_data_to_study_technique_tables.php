<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pomodoro', function (Blueprint $table): void {
            $table->longText('session_data')->nullable()->after('duration');
        });

        Schema::table('leitner', function (Blueprint $table): void {
            $table->longText('session_data')->nullable()->after('deck_name');
        });
    }

    public function down(): void
    {
        Schema::table('pomodoro', function (Blueprint $table): void {
            $table->dropColumn('session_data');
        });

        Schema::table('leitner', function (Blueprint $table): void {
            $table->dropColumn('session_data');
        });
    }
};
