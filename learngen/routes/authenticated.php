<?php

use App\Http\Controllers\SessionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'verified', 'check.jwt.expiry'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    // Temporary placeholders until dedicated pages are added.
    Route::get('/library', function () {
        return Inertia::render('Dashboard');
    })->name('library');

    Route::get('/sessions', function () {
        return Inertia::render('Sessions');
    })->name('sessions');

    Route::post('/session/generate', [SessionController::class, 'generate'])
        ->name('session.generate');

    Route::get('/settings', function () {
        return Inertia::render('Dashboard');
    })->name('settings');

    Route::get('/profile', function () {
        return Inertia::render('Dashboard');
    })->name('profile');
});
