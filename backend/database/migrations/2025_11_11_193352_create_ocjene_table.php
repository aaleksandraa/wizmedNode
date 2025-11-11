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
        Schema::create('ocjene', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('doktor_id')->constrained('doktori')->onDelete('cascade');
            $table->integer('ocjena')->unsigned();
            $table->text('komentar')->nullable();
            $table->timestamps();
            
            $table->unique(['user_id', 'doktor_id']);
            $table->index('doktor_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ocjene');
    }
};
