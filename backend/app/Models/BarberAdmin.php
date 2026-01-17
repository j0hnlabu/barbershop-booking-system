<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class BarberAdmin extends Authenticatable
{
    use HasFactory, HasApiTokens, Notifiable;

    protected $table = 'barber_admin'; // Explicitly define table name
    protected $primaryKey = 'admin_id'; // Define primary key
    public $timestamps = false;

    protected $fillable = [
        'username',
        'email',
        'full_name',
        'password',
    ];

    protected $hidden = [
        'password',
    ];
}