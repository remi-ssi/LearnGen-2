<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Mingration
{
    public function up():void
    {
        Schema::create('materials', function(Blueprint $table) {
            $table->id('material_id');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('title', 300);
            $table->string('file_type', 100);
            $table->string('file_path', 1024);
            $table->timestampTz('uploaded_at')->useCurrent();

            $table->index('user_id');
        });
    }

    public function down():void
    {
        Schema::dropIfExists('materials');
    }
}

?>