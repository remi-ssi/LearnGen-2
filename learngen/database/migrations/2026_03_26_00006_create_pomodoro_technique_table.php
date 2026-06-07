<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('pomodoro', function (Blueprint $table) {
            $table->foreignId('session_id')->primary()->constrained('study_sessions', 'session_id')->cascadeOnDelete();
            $table->unsignedInteger('work_interval')->default(20); // mins
            $table->unsignedInteger('break_interval')->default(5); // mins
            $table->unsignedInteger('cycles')->default(4);
            $table->unsignedInteger('duration')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pomodoro');
    }
};