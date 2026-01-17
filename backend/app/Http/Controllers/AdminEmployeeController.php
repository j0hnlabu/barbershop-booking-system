<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;

class AdminEmployeeController extends Controller
{
    // 1. LIST ALL EMPLOYEES
    public function index()
    {
        return response()->json(Employee::all());
    }

    // 2. GET SINGLE EMPLOYEE (For Editing)
    public function show($id)
    {
        return response()->json(Employee::findOrFail($id));
    }

    // 3. CREATE NEW EMPLOYEE
    public function store(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'phone_number' => 'required|string|max:20',
            'email' => 'required|email|unique:employees,email',
        ]);

        $employee = Employee::create($validated);

        return response()->json(['message' => 'Employee created', 'employee' => $employee]);
    }

    // 4. UPDATE EMPLOYEE
    public function update(Request $request, $id)
    {
        $employee = Employee::findOrFail($id);

        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'phone_number' => 'required|string|max:20',
            // Ensure email is unique, but ignore the current employee's ID
            'email' => 'required|email|unique:employees,email,' . $id . ',employee_id',
        ]);

        $employee->update($validated);

        return response()->json(['message' => 'Employee updated', 'employee' => $employee]);
    }

    // 5. DELETE EMPLOYEE
    public function destroy($id)
    {
        Employee::findOrFail($id)->delete();
        return response()->json(['message' => 'Employee deleted']);
    }
}