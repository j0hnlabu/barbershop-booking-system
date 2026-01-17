<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\EmployeeSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminScheduleController extends Controller
{


    // 2. Get Specific Schedule for an Employee
    public function getSchedule($employeeId)
    {
        $schedule = EmployeeSchedule::where('employee_id', $employeeId)->get();
        return response()->json($schedule);
    }

    // 3. Save Schedule (Delete Old -> Insert New)
    public function saveSchedule(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required|integer',
            'schedule' => 'required|array', // Array of active days
        ]);

        $empId = $validated['employee_id'];
        $newSchedule = $validated['schedule'];

        DB::transaction(function () use ($empId, $newSchedule) {
            // 1. Delete existing schedule for this employee
            EmployeeSchedule::where('employee_id', $empId)->delete();

            // 2. Insert new rows
            foreach ($newSchedule as $row) {
                // Only insert if "active" is true (Frontend sends this)
                if (isset($row['active']) && $row['active'] == true) {
                    EmployeeSchedule::create([
                        'employee_id' => $empId,
                        'day_id' => $row['day_id'],
                        'from_hour' => $row['from_hour'],
                        'to_hour' => $row['to_hour'],
                    ]);
                }
            }
        });

        return response()->json(['message' => 'Schedule updated successfully']);
    }

    public function getEmployees()
    {
        // Fetch employees WITH their schedule rows
        $employees = Employee::with('schedule')->get();
        return response()->json($employees);
    }
}