<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LegacyDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Admin User
        DB::table('barber_admin')->insertOrIgnore([
            ['username' => 'admin', 'email' => 'admin@test.com', 'full_name' => 'Admin', 'password' => bcrypt('password')]
        ]);

        // 2. Service Categories
        DB::table('service_categories')->insertOrIgnore([
            ['category_id' => 1, 'category_name' => 'Haircut'],
            ['category_id' => 2, 'category_name' => 'Shaving'],
            ['category_id' => 3, 'category_name' => 'Styling'],
        ]);

        // 3. Services
        DB::table('services')->insertOrIgnore([
            ['service_name' => 'Regular Haircut', 'service_description' => 'Standard cut', 'service_price' => 25.00, 'service_duration' => 30, 'category_id' => 1],
            ['service_name' => 'Fade & Style', 'service_description' => 'Fade cut with styling', 'service_price' => 35.00, 'service_duration' => 45, 'category_id' => 1],
            ['service_name' => 'Clean Shave', 'service_description' => 'Hot towel shave', 'service_price' => 20.00, 'service_duration' => 30, 'category_id' => 2],
            ['service_name' => 'Beard Trim', 'service_description' => 'Shape up', 'service_price' => 15.00, 'service_duration' => 20, 'category_id' => 2],
        ]);

        // 4. Employees
        // We capture IDs to use in the schedule below
        $emp1 = DB::table('employees')->insertGetId(['full_name' => 'Hafiz Hakim', 'phone_number' => '0123456789', 'email' => 'hafiz@barber.com']);
        $emp2 = DB::table('employees')->insertGetId(['full_name' => 'Ali Baba', 'phone_number' => '0198765432', 'email' => 'ali@barber.com']);

        // 5. Employee Schedules (CRITICAL FOR STEP 3)
        // We give both barbers a shift from 10:00 to 20:00 for all 7 days of the week (0=Sunday, 6=Saturday)
        $schedules = [];
        $employees = [$emp1, $emp2];

        foreach ($employees as $empId) {
            for ($day = 0; $day <= 6; $day++) {
                $schedules[] = [
                    'employee_id' => $empId,
                    'day_id' => $day,
                    'from_hour' => '10:00:00',
                    'to_hour' => '20:00:00'
                ];
            }
        }
        DB::table('employees_schedule')->insert($schedules);
    }
}