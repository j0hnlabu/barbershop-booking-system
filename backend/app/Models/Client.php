<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable; // Import this!
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // Important for API Tokens

class Client extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'clients';        // Your table name
    protected $primaryKey = 'client_id'; // Your primary key
    public $timestamps = false;          // Your table doesn't have created_at/updated_at

    protected $fillable = [
        'full_name',
        'phone_number',
        'client_email',
        'username',
        'password',
        'is_active',
        'date_registered'
    ];

    protected $hidden = [
        'password', // Hide password when returning user data
    ];

    // Tell Laravel that the "password" field is actually called "password"
    // (This is default, but good to be explicit)
    public function getAuthPassword()
    {
        return $this->password;
    }
}