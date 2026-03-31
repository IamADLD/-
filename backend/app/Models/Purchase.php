<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Purchase extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_no',
        'item',
        'amount',
        'supplier_name',
        'supplier_phone',
        'pay_method',
        'purchased_at',
    ];

    protected $casts = [
        'purchased_at' => 'date',
    ];
}
