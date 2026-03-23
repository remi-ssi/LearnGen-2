<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migrations {

    public function up():void
    {
        Schema::create('feynman', function (Blueprint $table){
            $table->id('session_id')->primary()->constraint('study_sessions')->onDelete('cascade');
            $table->string('concept', 300);
            $table->text('explanation');
            $table->text('feedback')->nullable();
            $table->text('revision_needed')->default(false);
        });
    }

    public function down():void
    {
        Schema::dropIfExists('feynman');
    }
}
?>