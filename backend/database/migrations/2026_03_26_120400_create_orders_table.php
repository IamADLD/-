<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('table_id')->nullable()->constrained('tables')->nullOnDelete();
            $table->string('customer_name')->nullable();
            $table->string('phone', 30)->nullable();
            $table->unsignedInteger('persons')->default(1);
            $table->enum('channel', ['dine_in', 'takeaway'])->default('dine_in');
            $table->enum('section', ['kitchen', 'bar', 'shisha', 'mixed'])->default('mixed');
            $table->enum('status', ['new', 'preparing', 'ready', 'canceled', 'completed'])->default('new');
            $table->enum('payment_method', ['cash', 'bank'])->nullable();
            $table->decimal('discount_pct', 5, 2)->unsigned()->default(0);
            $table->decimal('subtotal', 10, 2)->unsigned()->default(0);
            $table->decimal('total', 10, 2)->unsigned()->default(0);
            $table->timestamp('placed_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
