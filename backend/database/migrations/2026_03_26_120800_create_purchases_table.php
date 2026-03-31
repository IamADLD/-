<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('purchases', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_no')->nullable();
            $table->string('item');
            $table->decimal('amount', 10, 2);
            $table->string('supplier_name')->nullable();
            $table->string('supplier_phone', 30)->nullable();
            $table->enum('pay_method', ['cash', 'bank'])->default('cash');
            $table->date('purchased_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchases');
    }
};
