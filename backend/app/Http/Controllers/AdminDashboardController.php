<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Client;
use App\Models\Service;
use App\Models\Employee;
use App\Models\Appointment;
use Carbon\Carbon;

class AdminDashboardController extends Controller
{
    public function getStats()
    {
        return response()->json([
            'total_clients' => Client::count(),
            'total_services' => Service::count(),
            'total_employees' => Employee::count(),
            'total_appointments' => Appointment::count(),
        ]);
    }

    public function getAppointments(Request $request)
    {
        $type = $request->query('type', 'all'); // 'upcoming', 'all', 'canceled'

        $query = Appointment::with(['client', 'employee', 'services']);

        if ($type === 'upcoming') {
            // Equivalent to: start_time >= NOW() AND canceled = 0
            $query->where('start_time', '>=', Carbon::now())
                ->where('canceled', 0)
                ->where('is_completed', 0)
                ->orderBy('start_time', 'asc');
        } elseif ($type === 'canceled') {
            // Equivalent to: canceled = 1
            $query->where('canceled', 1)
                ->orderBy('start_time', 'desc');
        } else {
            // All bookings
            $query->orderBy('start_time', 'desc');
        }

        $appointments = $query->get()->map(function ($appt) {
            return [
                'appointment_id' => $appt->appointment_id,
                'start_time' => $appt->start_time,
                'end_time_expected' => $appt->end_time_expected,
                'client_name' => $appt->client ? $appt->client->full_name : 'Unknown',
                'employee_name' => $appt->employee ? $appt->employee->full_name : 'Unknown',
                'cancellation_reason' => $appt->cancellation_reason,
                'canceled' => $appt->canceled,
                // Combine services into a single string like "Haircut + Wash"
                'services_list' => $appt->services->pluck('service_name')->join(' + ')
            ];
        });

        return response()->json($appointments);
    }

    // Admin Cancel Function
    public function cancelAppointment(Request $request, $id)
    {
        $appt = Appointment::findOrFail($id);
        $appt->canceled = 1;
        $appt->cancellation_reason = $request->input('reason', 'Cancelled by Admin');
        $appt->save();

        return response()->json(['message' => 'Appointment canceled']);
    }

    // Fetch all clients
    public function getAllClients()
    {
        // Select specific columns to be safe (avoid sending passwords)
        $clients = Client::select('client_id', 'full_name', 'phone_number', 'client_email')
            ->orderBy('client_id', 'desc')
            ->get();

        return response()->json($clients);
    }

    public function completeAppointment($id)
    {
        $appt = Appointment::findOrFail($id);
        $appt->is_completed = 1;
        $appt->save();

        return response()->json(['message' => 'Appointment marked as completed']);
    }
}