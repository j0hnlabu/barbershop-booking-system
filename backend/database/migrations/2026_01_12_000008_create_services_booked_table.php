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
        Schema::create('services_booked', function (Blueprint $table) {
            // Pivot table often doesn't need a single ID, but uses a composite key
            $table->unsignedBigInteger('appointment_id');
            $table->unsignedBigInteger('service_id');
    
            $table->primary(['appointment_id', 'service_id']); // Unique pair
            $table->foreign('appointment_id')->references('appointment_id')->on('appointments')->onDelete('cascade');
            $table->foreign('service_id')->references('service_id')->on('services')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services_booked');
    }
};
