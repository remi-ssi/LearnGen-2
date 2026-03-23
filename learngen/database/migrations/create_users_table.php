<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Databse\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function(Blueprint $table) {
            $table->bigIncrements('user_id');
            $table->string('username', 50)->unique();
            $table->string('email', 255)->unique();
            $table->string('password_hashed', 255);
            $table->timestamp('email_verified_at')->nullable();
            $table->timestampTz('created_at')->useCurrent();

            $table->index('email');
            $table->index('username');

        });
    }

    public function down():void
    {
        Schema::dropIfExists('users');
    }
}
?>