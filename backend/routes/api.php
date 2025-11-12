<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\{
    AuthController,
    DoctorController,
    AppointmentController,
    AdminController,
    ReviewController,
    ClinicController,
    CityController,
    SpecialtyController,
    ServiceController,
    UploadController,
    RecenzijaController
};

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/password/forgot', [AuthController::class, 'forgotPassword']);
Route::post('/password/reset', [AuthController::class, 'resetPassword']);

// Public doctor routes
Route::get('/doctors', [DoctorController::class, 'index']);
Route::get('/doctors/slug/{slug}', [DoctorController::class, 'show']);
Route::get('/doctors/{id}', [DoctorController::class, 'showById']);
Route::get('/doctors/{id}/available-slots', [DoctorController::class, 'availableSlots']);
Route::get('/doctors/{id}/booked-slots', [DoctorController::class, 'bookedSlots']);

// Public appointment routes (guest booking)
Route::post('/appointments/guest', [AppointmentController::class, 'storeGuest']);

// Public lookup routes
Route::get('/cities', [CityController::class, 'index']);
Route::get('/cities/{slug}', [CityController::class, 'show']);
Route::get('/clinics', [ClinicController::class, 'index']);
Route::get('/clinics/{slug}', [ClinicController::class, 'show']);
Route::get('/specialties', [SpecialtyController::class, 'index']);
Route::get('/specialties/{slug}', [SpecialtyController::class, 'show']);

// Public reviews
Route::get('/reviews/doctor/{doktorId}', [ReviewController::class, 'getDoctorReviews']);
Route::get('/recenzije/doktor/{doktorId}', [RecenzijaController::class, 'getByDoktor']);
Route::get('/recenzije/klinika/{klinikaId}', [RecenzijaController::class, 'getByKlinika']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    // Doctor profile management (doctor or admin only)
    Route::middleware('doctor')->group(function () {
        Route::get('/doctors/me/profile', [DoctorController::class, 'myProfile']);
        Route::put('/doctors/me/profile', [DoctorController::class, 'updateProfile']);
        Route::put('/doctors/me/schedule', [DoctorController::class, 'updateSchedule']);
        
        // Doctor appointments
        Route::get('/appointments/doctor', [AppointmentController::class, 'doctorAppointments']);
        Route::post('/appointments/doctor/manual', [AppointmentController::class, 'storeManual']);
        Route::put('/appointments/{id}/status', [AppointmentController::class, 'updateStatus']);
        
        // Services (Doctor)
        Route::get('/services/my', [ServiceController::class, 'myServices']);
        Route::post('/services', [ServiceController::class, 'store']);
        Route::put('/services/{id}', [ServiceController::class, 'update']);
        Route::delete('/services/{id}', [ServiceController::class, 'destroy']);
    });
    
    // Clinic Dashboard (clinic staff only)
    Route::middleware('role:clinic')->prefix('clinic')->group(function () {
        Route::get('/profile', [\App\Http\Controllers\Api\ClinicDashboardController::class, 'getProfile']);
        Route::put('/profile', [\App\Http\Controllers\Api\ClinicDashboardController::class, 'updateProfile']);
        Route::get('/appointments', [\App\Http\Controllers\Api\ClinicDashboardController::class, 'getAppointments']);
        Route::get('/doctors', [\App\Http\Controllers\Api\ClinicDashboardController::class, 'getDoctors']);
        Route::put('/appointments/{id}/status', [\App\Http\Controllers\Api\ClinicDashboardController::class, 'updateAppointmentStatus']);
        Route::get('/statistics', [\App\Http\Controllers\Api\ClinicDashboardController::class, 'getStatistics']);
    });
    
    // Appointments
    Route::get('/appointments/my', [AppointmentController::class, 'myAppointments']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::put('/appointments/{id}/reschedule', [AppointmentController::class, 'reschedule']);
    Route::delete('/appointments/{id}', [AppointmentController::class, 'cancel']);
    
    // Reviews
    Route::post('/reviews', [ReviewController::class, 'store']);
    Route::put('/reviews/{id}', [ReviewController::class, 'update']);
    
    // Recenzije
    Route::post('/recenzije', [RecenzijaController::class, 'store']);
    Route::put('/recenzije/{id}', [RecenzijaController::class, 'update']);
    Route::delete('/recenzije/{id}', [RecenzijaController::class, 'destroy']);
    Route::post('/recenzije/{id}/odgovor', [RecenzijaController::class, 'addResponse']);
    Route::get('/recenzije/termin/{terminId}/can-review', [RecenzijaController::class, 'canReview']);
    
    // Upload
    Route::post('/upload/image', [UploadController::class, 'uploadImage']);
    Route::delete('/upload/image', [UploadController::class, 'deleteImage']);
    
    // Admin routes (admin only)
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/users', [AdminController::class, 'getUsers']);
        Route::put('/users/{id}/role', [AdminController::class, 'updateUserRole']);
        
        Route::post('/doctors', [AdminController::class, 'createDoctor']);
        Route::put('/doctors/{id}', [AdminController::class, 'updateDoktor']);
        Route::delete('/doctors/{id}', [AdminController::class, 'deleteDoktor']);
        
        Route::post('/clinics', [AdminController::class, 'createClinic']);
        Route::put('/clinics/{id}', [AdminController::class, 'updateClinic']);
        Route::delete('/clinics/{id}', [AdminController::class, 'deleteClinic']);
        
        Route::post('/cities', [AdminController::class, 'createCity']);
        Route::put('/cities/{id}', [AdminController::class, 'updateCity']);
        Route::delete('/cities/{id}', [AdminController::class, 'deleteCity']);
        
        Route::post('/specialties', [AdminController::class, 'createSpecialty']);
        Route::put('/specialties/{id}', [AdminController::class, 'updateSpecialty']);
        Route::delete('/specialties/{id}', [AdminController::class, 'deleteSpecialty']);
    });
});

