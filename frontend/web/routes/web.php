<?php

use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\RegisterController;
use App\Http\Controllers\ReservationController;
use App\Http\Middleware\EnsureBackendAuthenticated;
use Illuminate\Support\Facades\Route;

// Public & Customer Pages (Ruang Rasa)
Route::get('/', [CustomerController::class, 'home'])->name('home');
Route::get('/about', [CustomerController::class, 'about'])->name('about');
Route::get('/tema', [CustomerController::class, 'tema'])->name('tema');
Route::get('/tema/{id}', [CustomerController::class, 'temaDetail'])->name('tema.show');
Route::get('/promotions', [CustomerController::class, 'promotions'])->name('promotions');
Route::get('/gallery', [CustomerController::class, 'gallery'])->name('gallery');
Route::get('/contact', [CustomerController::class, 'contact'])->name('contact');
Route::get('/faq', [CustomerController::class, 'faq'])->name('faq');

Route::prefix('customer')
->name('customer.')
->middleware(EnsureBackendAuthenticated::class)
->group(function () {
    Route::get('/', [CustomerController::class, 'dashboard'])
        ->name('dashboard');
    Route::get('/reserve', [CustomerController::class, 'reserve'])->name('reserve');
    Route::post('/reserve', [ReservationController::class, 'store'])->name('reserve.store');
    Route::post('/reserve/check-availability', [ReservationController::class, 'verifyTableAvailability'])
        ->name('reserve.check-availability');
    Route::get('/reserve/tables', [ReservationController::class, 'tables'])
        ->name('reserve.tables');
    Route::get('/bookings', [CustomerController::class, 'bookings'])->name('bookings');
    Route::get('/bookings/{code}', [CustomerController::class, 'bookingDetail'])->name('bookings.show');
    Route::post('/bookings/{code}/cancel', [ReservationController::class, 'cancel'])->name('bookings.cancel');
});

// Existing Auth Routes (Untouched)
Route::get('/login', [LoginController::class, 'show'])->name('login.form');
Route::post('/login', [LoginController::class, 'login'])->name('login');

Route::get('/register', [RegisterController::class, 'show'])->name('register');
Route::post('/register', [RegisterController::class, 'register'])->name('register.submit');

Route::get('/verify-email/notice', [RegisterController::class, 'notice'])->name('verification.notice');
Route::get('/verify-email', [RegisterController::class, 'verify'])->name('verification.verify');
Route::post('/verify-email/resend', [RegisterController::class, 'resend'])->name('verification.resend');

Route::middleware('backend.auth')->group(function () {
    Route::post('/logout', [DashboardController::class, 'logout'])->name('logout');
});
