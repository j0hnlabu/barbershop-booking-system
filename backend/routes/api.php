<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\ClientAuthController;

// Public Routes (No login required)
Route::post('/login', [ClientAuthController::class, 'login']);
Route::post('/register', [ClientAuthController::class, 'register']);
Route::get('/services', [App\Http\Controllers\ServiceController::class, 'index']);

// Public Admin Route (Login)
Route::post('/admin/login', [App\Http\Controllers\AdminAuthController::class, 'login']);

// Protected Routes (Login required)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [ClientAuthController::class, 'logout']);
    Route::get('/appointments', [App\Http\Controllers\AppointmentController::class, 'index']);
    Route::get('/appointments/availability', [App\Http\Controllers\AppointmentController::class, 'getAvailability']);
    Route::get('/employees', [App\Http\Controllers\EmployeeController::class, 'index']);
    Route::post('/appointments', [App\Http\Controllers\AppointmentController::class, 'store']);
    Route::post('/check-slots', [App\Http\Controllers\AppointmentController::class, 'checkSlots']);
    Route::post('/appointments', [App\Http\Controllers\AppointmentController::class, 'store']);
    Route::post('/appointments/{id}/cancel', [App\Http\Controllers\AppointmentController::class, 'cancel']);
    Route::put('/profile', [App\Http\Controllers\ClientAuthController::class, 'updateProfile']);

    // Public Admin Route (Login)
    // Route::post('/admin/login', [App\Http\Controllers\AdminAuthController::class, 'login']);

    // Protected Admin Routes
    Route::middleware(['auth:sanctum'])->prefix('admin')->group(function () {

        Route::post('/logout', [App\Http\Controllers\AdminAuthController::class, 'logout']);

        // Test route to check if admin is logged in
        Route::get('/me', function (Request $request) {
            return $request->user();
        });

        Route::get('/stats', [App\Http\Controllers\AdminDashboardController::class, 'getStats']);
        Route::get('/appointments', [App\Http\Controllers\AdminDashboardController::class, 'getAppointments']);
        Route::post('/appointments/{id}/cancel', [App\Http\Controllers\AdminDashboardController::class, 'cancelAppointment']);
        Route::post('/appointments/{id}/complete', [App\Http\Controllers\AdminDashboardController::class, 'completeAppointment']);
        Route::get('/clients', [App\Http\Controllers\AdminDashboardController::class, 'getAllClients']);

        // Employees
        Route::get('/employees', [App\Http\Controllers\AdminEmployeeController::class, 'index']);
        Route::get('/employees/{id}', [App\Http\Controllers\AdminEmployeeController::class, 'show']);
        Route::post('/employees', [App\Http\Controllers\AdminEmployeeController::class, 'store']);
        Route::put('/employees/{id}', [App\Http\Controllers\AdminEmployeeController::class, 'update']);
        Route::delete('/employees/{id}', [App\Http\Controllers\AdminEmployeeController::class, 'destroy']);

        // Services
        Route::get('/services', [App\Http\Controllers\AdminServiceController::class, 'getServices']);
        Route::post('/services', [App\Http\Controllers\AdminServiceController::class, 'storeService']);
        Route::put('/services/{id}', [App\Http\Controllers\AdminServiceController::class, 'updateService']);
        Route::delete('/services/{id}', [App\Http\Controllers\AdminServiceController::class, 'deleteService']);

        // Schedule
        Route::get('/schedule/employees', [App\Http\Controllers\AdminScheduleController::class, 'getEmployees']);
        Route::get('/schedule/{employeeId}', [App\Http\Controllers\AdminScheduleController::class, 'getSchedule']);
        Route::post('/schedule', [App\Http\Controllers\AdminScheduleController::class, 'saveSchedule']);

        // Categories
        Route::get('/categories', [App\Http\Controllers\AdminServiceController::class, 'getCategories']);
        Route::post('/categories', [App\Http\Controllers\AdminServiceController::class, 'storeCategory']);
        Route::put('/categories/{id}', [App\Http\Controllers\AdminServiceController::class, 'updateCategory']);
        Route::delete('/categories/{id}', [App\Http\Controllers\AdminServiceController::class, 'deleteCategory']);
    });

    // Test route to see if token works
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});