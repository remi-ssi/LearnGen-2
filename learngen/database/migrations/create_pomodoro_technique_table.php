<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Migrations {

    public function up():void 
    {
        Schema::create('pomodoro', function (Blueprint $table){
            $table->foreignId('session_id')->primary()->constrained('study_sessions')->onDelete('cascade');
            $table->integer('work_interval'); //mins
            $table->integer('break_interval'); //mins
            $table->integer('cycles')->default(1);
        });
    }

    public function down():void 
    {
        Schema::dropIfExists('pomodoro');
    }
}
?>