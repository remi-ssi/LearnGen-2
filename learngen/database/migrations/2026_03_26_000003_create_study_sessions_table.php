<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('study_sessions', function (Blueprint $table) {
            $table->id('session_id');
            $table->foreignId('material_id')->constrained('materials', 'material_id')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('session_type', 50);
            $table->unsignedSmallInteger('duration');
            $table->timestampTz('created_at')->useCurrent();
            $table->timestampTz('completed_at')->nullable();
            $table->string('status', 30)->default('active');

            $table->index('user_id');
            $table->index('material_id');
            $table->index('status');
        });
    }

    public function down():void
    {
        Schema::dropIfExists('study_sessions');
    }
};
