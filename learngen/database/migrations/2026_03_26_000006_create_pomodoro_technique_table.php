<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('pomodoro', function (Blueprint $table) {
            $table->foreignId('session_id')->primary()->constrained('study_sessions', 'session_id')->cascadeOnDelete();
            $table->unsignedSmallInteger('work_interval'); // mins
            $table->unsignedSmallInteger('break_interval'); // mins
            $table->unsignedSmallInteger('cycles')->default(1);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pomodoro');
    }
};