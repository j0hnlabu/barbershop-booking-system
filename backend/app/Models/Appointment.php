<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasFactory;

    protected $table = 'appointments';
    protected $primaryKey = 'appointment_id';
    public $timestamps = false;

    protected $fillable = [
        'start_time',
        'end_time_expected',
        'canceled',
        'cancellation_reason',
        'is_completed',
        'client_id',
        'employee_id',
    ];
    // Link to Client
    public function client()
    {
        return $this->belongsTo(Client::class, 'client_id');
    }

    // Link to Employee (Barber)
    public function employee()
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    // Link to Services (Many-to-Many via services_booked)
    public function services()
    {
        return $this->belongsToMany(Service::class, 'services_booked', 'appointment_id', 'service_id');
    }
}
