<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasFactory;

    protected $table = 'employees';
    protected $primaryKey = 'employee_id';
    protected $fillable = [
        'full_name',
        'phone_number',
        'email'
    ];

    // Uncomment the line below if your database table does NOT have created_at/updated_at columns
    public $timestamps = false;

    public function schedule()
    {
        return $this->hasMany(EmployeeSchedule::class, 'employee_id', 'employee_id');
    }
}