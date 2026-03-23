<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migrations {

    public function up():void 
    {
        Schema::create('progress', function(Blueprint $table){
            $table->id('progress_id');
            $table->foreignId('task_id')->constrained('tasks')->onDelete('cascade');
            $table->string('status', 30)->default('pending');
            $table->timestampTz('completed_at')->nullable();

            $table->index('task_id');
        });
    }

    public function down():void
    {
        Schema::dropIfExists('progress');
    }
}
?>