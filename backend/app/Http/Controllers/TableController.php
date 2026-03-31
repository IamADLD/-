<?php

namespace App\Http\Controllers;

use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

use App\Http\Controllers\Concerns\LogsActivity;

class TableController extends Controller
{
    use LogsActivity;

    public function index()
    {
        return Table::orderBy('table_number')->get();
    }

    public function publicIndex()
    {
        // إرجاع جميع الطاولات لتمكين طلبات متكررة لنفس الطاولة مع كلمة المرور
        return Table::orderBy('table_number')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'table_number' => 'required|string|max:10|unique:tables,table_number',
            'passcode' => 'required|string|max:20',
            'status' => ['required', Rule::in(['available', 'occupied', 'closed'])],
        ]);

        $table = Table::create($data);
        $this->logActivity($request, 'table.create', Table::class, $table->id, $data);
        return response()->json($table, 201);
    }

    public function update(Request $request, Table $table)
    {
        $data = $request->validate([
            'table_number' => ['string', 'max:10', Rule::unique('tables', 'table_number')->ignore($table->id)],
            'passcode' => 'string|max:20',
            'status' => [Rule::in(['available', 'occupied', 'closed'])],
        ]);

        $table->update($data);
        $this->logActivity($request, 'table.update', Table::class, $table->id, $data);
        return $table;
    }

    public function destroy(Table $table)
    {
        $table->delete();
        // request() helper ok here
        $this->logActivity(request(), 'table.delete', Table::class, $table->id);
        return response()->noContent();
    }
}
