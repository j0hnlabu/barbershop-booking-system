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
        Schema::create('appointments', function (Blueprint $table) {
            $table->id('appointment_id');
            $table->timestamp('date_created')->useCurrent();
            $table->unsignedBigInteger('client_id');
            $table->unsignedBigInteger('employee_id');
            $table->timestamp('start_time')->useCurrent();
            $table->timestamp('end_time_expected')->useCurrent();
            $table->boolean('canceled')->default(0);
            $table->text('cancellation_reason')->nullable();
            $table->string('status', 20)->default('upcoming');
    
            $table->foreign('client_id')->references('client_id')->on('clients')->onDelete('cascade');
            $table->foreign('employee_id')->references('employee_id')->on('employees')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
