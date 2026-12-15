<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('session_generation_jobs', function (Blueprint $table) {
            $table->string('topic')->nullable()->after('validated_data');
            $table->text('topic_description')->nullable()->after('topic');
        });

        Schema::table('materials', function (Blueprint $table) {
            $table->string('file_type', 50)->nullable()->change();
            $table->string('file_path')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('session_generation_jobs', function (Blueprint $table) {
            $table->dropColumn(['topic', 'topic_description']);
        });

        Schema::table('materials', function (Blueprint $table) {
            $table->string('file_type', 50)->nullable(false)->change();
            $table->string('file_path')->nullable(false)->change();
        });
    }
};
