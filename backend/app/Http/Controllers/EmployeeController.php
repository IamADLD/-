<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Http\Controllers\Concerns\LogsActivity;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    use LogsActivity;

    public function index()
    {
        return Employee::orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:30',
            'work_date' => 'nullable|date',
            'salary' => 'numeric|min:0',
            'pay_method' => 'nullable|in:cash,bank',
            'hours' => 'numeric|min:0',
            'paid' => 'boolean',
            'advance' => 'numeric|min:0',
            'balance' => 'numeric|min:0',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $employee = Employee::create($data);
        $this->logActivity($request, 'employee.create', Employee::class, $employee->id, $data);
        return response()->json($employee, 201);
    }

    public function update(Request $request, Employee $employee)
    {
        $data = $request->validate([
            'name' => 'string|max:255',
            'phone' => 'nullable|string|max:30',
            'work_date' => 'nullable|date',
            'salary' => 'numeric|min:0',
            'pay_method' => 'nullable|in:cash,bank',
            'hours' => 'numeric|min:0',
            'paid' => 'boolean',
            'advance' => 'numeric|min:0',
            'balance' => 'numeric|min:0',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $employee->update($data);
        $this->logActivity($request, 'employee.update', Employee::class, $employee->id, $data);
        return $employee;
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();
        $this->logActivity(request(), 'employee.delete', Employee::class, $employee->id);
        return response()->noContent();
    }
}
