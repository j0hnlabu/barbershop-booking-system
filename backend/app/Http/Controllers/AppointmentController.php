<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        // Existing logic for viewing appointments...
        $clientId = $request->user()->client_id;
        $appointments = DB::table('appointments as a')
            ->join('employees as e', 'a.employee_id', '=', 'e.employee_id')
            ->join('services_booked as sb', 'a.appointment_id', '=', 'sb.appointment_id')
            ->join('services as s', 'sb.service_id', '=', 's.service_id')
            ->select('a.appointment_id', 'e.full_name as barber_name', 'a.start_time', 'a.canceled', 'a.is_completed', DB::raw('GROUP_CONCAT(s.service_name SEPARATOR ", ") as services'))
            ->where('a.client_id', $clientId)
            ->groupBy('a.appointment_id', 'e.full_name', 'a.start_time', 'a.canceled', 'a.is_completed')
            ->orderBy('a.start_time', 'asc')
            ->get();
        return response()->json($appointments);
    }

    // --- GET /appointments/availability?date=&employee_id=&duration= ---
    public function getAvailability(Request $request)
    {
        $request->validate([
            'date'        => 'required|date_format:Y-m-d',
            'employee_id' => 'required|integer',
            'duration'    => 'required|integer|min:1',
        ]);

        $employeeId    = (int) $request->employee_id;
        $totalDuration = (int) $request->duration;
        $dateString    = $request->date;

        // Find the barber's schedule for the requested day-of-week
        $dayId    = \Carbon\Carbon::parse($dateString)->dayOfWeek; // 0=Sun … 6=Sat
        $schedule = DB::table('employees_schedule')
            ->where('employee_id', $employeeId)
            ->where('day_id', $dayId)
            ->first();

        if (!$schedule) {
            return response()->json([]); // Barber doesn't work that day
        }

        $shiftStart = \Carbon\Carbon::parse($dateString . ' ' . $schedule->from_hour);
        $shiftEnd   = \Carbon\Carbon::parse($dateString . ' ' . $schedule->to_hour);

        // Existing booked appointments for this barber on this date
        $existingAppointments = DB::table('appointments')
            ->where('employee_id', $employeeId)
            ->whereDate('start_time', $dateString)
            ->where('canceled', 0)
            ->get();

        $slots    = [];
        $slotTime = $shiftStart->copy();

        while ($slotTime->lt($shiftEnd)) {
            $slotEndTime = $slotTime->copy()->addMinutes($totalDuration);

            // Stop if the appointment would exceed shift end
            if ($slotEndTime->gt($shiftEnd)) break;

            // Check for overlaps with existing appointments
            $isAvailable = true;
            foreach ($existingAppointments as $appt) {
                $apptStart = \Carbon\Carbon::parse($appt->start_time);
                $apptEnd   = \Carbon\Carbon::parse($appt->end_time_expected);

                if ($slotTime->lt($apptEnd) && $slotEndTime->gt($apptStart)) {
                    $isAvailable = false;
                    break;
                }
            }

            if ($isAvailable) {
                // Skip past slots for today
                if (\Carbon\Carbon::parse($dateString)->isToday() && $slotTime->lt(now())) {
                    // skip
                } else {
                    $slots[] = $slotTime->format('H:i');
                }
            }

            $slotTime->addMinutes($totalDuration);
        }

        return response()->json($slots);
    }

    // --- REPLACES calendar.php ---
    public function checkSlots(Request $request)
    {
        $request->validate([
            'employee_id' => 'required|integer',
            'service_ids' => 'required|array',
            'service_ids.*' => 'integer'
        ]);

        $employeeId = $request->employee_id;
        $serviceIds = $request->service_ids;

        // 1. Calculate Total Duration
        // We cast to (int) to ensure Carbon doesn't crash
        $totalDuration = (int) DB::table('services')
            ->whereIn('service_id', $serviceIds)
            ->sum('service_duration');

        if ($totalDuration == 0)
            return response()->json([], 200);

        // 2. Loop through next 10 days
        $availableDays = [];
        $startDate = \Carbon\Carbon::today();
        $daysToCheck = 10;

        for ($i = 0; $i < $daysToCheck; $i++) {
            $currentDate = $startDate->copy()->addDays($i);
            $dayId = $currentDate->dayOfWeek; // 0 (Sunday) to 6 (Saturday)
            $dateString = $currentDate->format('Y-m-d');

            // Find schedule for this specific day
            $schedule = DB::table('employees_schedule')
                ->where('employee_id', $employeeId)
                ->where('day_id', $dayId)
                ->first();

            if (!$schedule)
                continue; // Barber is not working this day

            $shiftStart = \Carbon\Carbon::parse($dateString . ' ' . $schedule->from_hour);
            $shiftEnd = \Carbon\Carbon::parse($dateString . ' ' . $schedule->to_hour);

            // Get existing appointments to check for overlaps
            $existingAppointments = DB::table('appointments')
                ->where('employee_id', $employeeId)
                ->whereDate('start_time', $dateString)
                ->where('canceled', 0)
                ->get();

            $slots = [];
            $slotTime = $shiftStart->copy();

            while ($slotTime->lt($shiftEnd)) {
                $slotEndTime = $slotTime->copy()->addMinutes($totalDuration);

                // Stop if the appointment goes past the shift end
                if ($slotEndTime->gt($shiftEnd))
                    break;

                // Check for Overlaps
                $isAvailable = true;
                foreach ($existingAppointments as $appt) {
                    $apptStart = \Carbon\Carbon::parse($appt->start_time);
                    $apptEnd = \Carbon\Carbon::parse($appt->end_time_expected);

                    if ($slotTime->lt($apptEnd) && $slotEndTime->gt($apptStart)) {
                        $isAvailable = false;
                        break;
                    }
                }

                if ($isAvailable) {
                    // Don't show past time slots if checking today
                    if ($currentDate->isToday() && $slotTime->lt(now())) {
                        // skip
                    } else {
                        $slots[] = $slotTime->format('H:i');
                    }
                }

                $slotTime->addMinutes($totalDuration);
            }

            if (!empty($slots)) {
                $availableDays[] = [
                    'date' => $dateString,
                    'day_name' => $currentDate->format('D'),
                    'display_date' => $currentDate->format('d M'),
                    'slots' => $slots
                ];
            }
        }

        return response()->json($availableDays);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'service_ids' => 'required|array',
            'employee_id' => 'required|exists:employees,employee_id',
            'start_time' => 'required|date',
        ]);

        $clientId = $request->user()->client_id;

        // Calculate total duration/price again (security)
        $services = DB::table('services')->whereIn('service_id', $validated['service_ids'])->get();
        $totalDuration = (int) $services->sum('service_duration');

        $startTime = Carbon::parse($validated['start_time']);
        $endTime = $startTime->copy()->addMinutes($totalDuration);

        DB::beginTransaction();
        try {
            // 1. Create Appointment
            $appointmentId = DB::table('appointments')->insertGetId([
                'start_time' => $startTime,
                'end_time_expected' => $endTime, // Matches your DB column name
                'canceled' => 0,
                'client_id' => $clientId,
                'employee_id' => $validated['employee_id']
            ]);

            // 2. Insert Services (Loop through array)
            $serviceData = [];
            foreach ($services as $service) {
                $serviceData[] = [
                    'appointment_id' => $appointmentId,
                    'service_id' => $service->service_id
                ];
            }
            DB::table('services_booked')->insert($serviceData);

            DB::commit();
            return response()->json(['message' => 'Appointment booked successfully!'], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Booking failed', 'error' => $e->getMessage()], 500);
        }
    }

    public function cancel(Request $request, $id)
    {
        $clientId = $request->user()->client_id;

        // 1. Find the appointment
        // We must ensure the appointment actually belongs to this user (Security!)
        $appointment = DB::table('appointments')
            ->where('appointment_id', $id)
            ->where('client_id', $clientId)
            ->first();

        if (!$appointment) {
            return response()->json(['message' => 'Appointment not found or unauthorized'], 404);
        }

        if ($appointment->is_completed) {
            return response()->json(['message' => 'Cannot cancel a completed appointment'], 400);
        }

        // 2. Update status
        DB::table('appointments')
            ->where('appointment_id', $id)
            ->update([
                'canceled' => 1,
                'cancellation_reason' => 'User requested cancellation'
            ]);

        return response()->json(['message' => 'Appointment canceled successfully']);
    }
}