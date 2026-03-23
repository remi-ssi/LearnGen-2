<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Migrations {

    public function up():void 
    {
        Schema::create('tasks', function (Blueprint $table){
            $table->id('task_id');
            $table->foreign_id('session_id')->constrained('study_sessions')->onDelete('cascade');
            $table->string('task_type', 50);
            $table->text('question')->nullable();
            $table->text('ref_text');
            $table->integer('order_no');

            $table->index('session_id');
            $table->index(['session_id', 'order_no']);
        });
    }

    public function down():void
    {
        Schema::dropIfExists('tasks');
    }
}
?>