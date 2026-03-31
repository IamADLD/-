<?php

namespace App\Http\Controllers;

use App\Models\Purchase;
use App\Http\Controllers\Concerns\LogsActivity;
use Illuminate\Http\Request;

class PurchaseController extends Controller
{
    use LogsActivity;

    public function index()
    {
        return Purchase::latest('purchased_at')->paginate(50);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'invoice_no' => 'nullable|string|max:255',
            'item' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'supplier_name' => 'nullable|string|max:255',
            'supplier_phone' => 'nullable|string|max:30',
            'pay_method' => 'required|in:cash,bank',
            'purchased_at' => 'date',
        ]);

        $purchase = Purchase::create($data);
        $this->logActivity($request, 'purchase.create', Purchase::class, $purchase->id, $data);
        return response()->json($purchase, 201);
    }

    public function update(Request $request, Purchase $purchase)
    {
        $data = $request->validate([
            'invoice_no' => 'nullable|string|max:255',
            'item' => 'string|max:255',
            'amount' => 'numeric|min:0',
            'supplier_name' => 'string|max:255',
            'supplier_phone' => 'string|max:30',
            'pay_method' => 'in:cash,bank',
            'purchased_at' => 'date',
        ]);

        $purchase->update($data);
        $this->logActivity($request, 'purchase.update', Purchase::class, $purchase->id, $data);
        return $purchase;
    }

    public function destroy(Purchase $purchase)
    {
        $purchase->delete();
        $this->logActivity(request(), 'purchase.delete', Purchase::class, $purchase->id);
        return response()->noContent();
    }
}
