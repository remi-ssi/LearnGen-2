<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('feynman', function (Blueprint $table) {
            $table->foreignId('session_id')->primary()->constrained('study_sessions', 'session_id')->cascadeOnDelete();
            $table->string('concept', 300);
            $table->text('explanation');
            $table->text('feedback')->nullable();
            $table->boolean('revision_needed')->default(false);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feynman');
    }
};