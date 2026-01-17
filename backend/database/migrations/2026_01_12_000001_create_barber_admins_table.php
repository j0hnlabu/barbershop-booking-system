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
        Schema::create('barber_admin', function (Blueprint $table) {
            $table->id('admin_id'); // Auto-increment integer
            $table->string('username', 50);
            $table->string('email', 50);
            $table->string('full_name', 50);
            $table->string('password', 255);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('barber_admins');
    }
};
