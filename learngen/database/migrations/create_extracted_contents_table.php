<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Migrations {

    public function up():void 
    {
        Schema::create('extracted_contents', function(Blueprint $table){
            $table->id('content_id');
            $table->foreignId('material_id')->constrained('materials')->onDeleted('cascade');
            $table->text('extracted_text');
            $table->timestampTz('created_at')->useCurrent();

            $table->index('material_id');
        });
    }

    public function down():void 
    {
        Schema::dropIfExists('extracted_contents');
    }
}
?>