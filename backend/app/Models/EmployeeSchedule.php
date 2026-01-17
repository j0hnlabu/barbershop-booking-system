<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmployeeSchedule extends Model
{
    use HasFactory;

    protected $table = 'employees_schedule';
    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'day_id', // 1=Mon, 2=Tue, ... 7=Sun
        'from_hour',
        'to_hour'
    ];
}