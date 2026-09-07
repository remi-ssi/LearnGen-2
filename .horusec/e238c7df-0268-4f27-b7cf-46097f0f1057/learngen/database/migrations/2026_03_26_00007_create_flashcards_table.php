<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Migration {
    public function up():void
    {
        Schema::create('flashcards', function (Blueprint $table){
            $table->id('card_id');
            $table->foreignId('material_id')->constrained('materials', 'material_id')->cascadeOnDelete();
            $table->string('front');
            $table->string('back');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('last_review_at')->nullable();
            $table->unsignedInteger('interval')->default(1);

            $table->index('material_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('flashcards');
    }
}
?>