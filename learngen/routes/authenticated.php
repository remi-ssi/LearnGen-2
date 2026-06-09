<?php

use App\Http\Controllers\PromptController;
use App\Http\Controllers\SessionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'verified', 'check.session.expiry'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    Route::get('/library', [SessionController::class, 'library'])->name('library');
    Route::get('/history', [SessionController::class, 'history'])->name('history');

    Route::get('/sessions', function () {
        return Inertia::render('Sessions');
    })->name('sessions');

    Route::get('/sessions/pomodoro', function () {
        return Inertia::render('PomodoroSession');
    })->name('sessions.pomodoro');

    Route::get('/sessions/pomodoro/{session}', [SessionController::class, 'showPomodoro'])
        ->name('sessions.pomodoro.show');

    Route::get('/sessions/leitner', function () {
        return Inertia::render('LeitnerSession');
    })->name('sessions.leitner');

    Route::get('/sessions/leitner/{session}', [SessionController::class, 'showLeitner'])
        ->name('sessions.leitner.show');

    Route::post('/session/generate', [SessionController::class, 'generate'])
        ->name('session.generate');

    Route::post('/session/{session}/complete', [SessionController::class, 'complete'])
        ->name('session.complete');

    Route::post('/prompt/generate', [PromptController::class, 'generate'])
        ->name('prompt.generate');

    Route::get('/settings', function () {
        return Inertia::render('Dashboard');
    })->name('settings');

    Route::get('/profile', function () {
        return Inertia::render('Dashboard');
    })->name('profile');
});
