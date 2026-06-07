<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('leitner_tasks', function (Blueprint $table) {
            $table->id('ltask_id');
            $table->foreignId('session_id')->constrained('study_sessions', 'session_id')->cascadeOnDelete();
            $table->foreignId('flashcard_id')->constrained('flashcards', 'card_id')->cascadeOnDelete();
            $table->unsignedSmallInteger('box_level')->default(1);
            $table->string('result', 50)->nullable();//correct or incorrect
            $table->unsignedInteger('order_no');
            $table->timestamp('reviewed_at')->nullable();
            
            $table->index('session_id');
            $table->index('flashcard_id');
            $table->index(['session_id', 'order_no']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leitner_tasks');
    }
};