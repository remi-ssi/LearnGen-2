<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('leitner', function (Blueprint $table) {
            $table->foreignId('session_id')->primary()->constrained('study_sessions', 'session_id')->cascadeOnDelete();
            $table->string('question', 300);
            $table->string('answer', 300);
            $table->string('box_level');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feynman');
    }
};