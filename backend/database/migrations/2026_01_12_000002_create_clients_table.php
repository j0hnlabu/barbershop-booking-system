<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up() {
        Schema::create('clients', function (Blueprint $table) {
            $table->id('client_id');
            $table->string('full_name', 255)->nullable();
            $table->string('phone_number', 30);
            $table->string('client_email', 50)->unique();
            $table->string('username', 50)->unique();
            $table->string('password', 255);
            $table->boolean('is_active')->default(1);
            $table->timestamp('date_registered')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
