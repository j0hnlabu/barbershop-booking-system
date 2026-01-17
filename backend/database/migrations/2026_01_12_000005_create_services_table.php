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
        Schema::create('services', function (Blueprint $table) {
            $table->id('service_id');
            $table->string('service_name', 50);
            $table->string('service_description', 255);
            $table->decimal('service_price', 6, 2);
            $table->integer('service_duration');
            $table->unsignedBigInteger('category_id');
            
            // Foreign Key
            $table->foreign('category_id')->references('category_id')->on('service_categories')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
