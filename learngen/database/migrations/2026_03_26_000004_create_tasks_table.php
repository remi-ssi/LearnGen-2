<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id('task_id');
            $table->foreignId('session_id')->constrained('study_sessions', 'session_id')->cascadeOnDelete();
            $table->string('task_type', 50);
            $table->text('question')->nullable();
            $table->text('ref_text');
            $table->unsignedInteger('order_no');

            $table->index('session_id');
            $table->index(['session_id', 'order_no']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};