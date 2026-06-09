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

    Route::get('/sessions', [SessionController::class, 'index'])->name('sessions');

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

    Route::get('/profile', function (Illuminate\Http\Request $request) {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => false,
            'status' => session('status'),
            'user' => $request->user(),
        ]);
    })->name('profile');

    Route::patch('/profile', function (Illuminate\Http\Request $request) {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $request->user()->id],
        ]);

        $request->user()->update([
            'name' => $request->name,
            'email' => $request->email,
        ]);

        return back()->with('status', 'profile-updated');
    })->name('profile.update');

    Route::delete('/profile', function (Illuminate\Http\Request $request) {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        auth()->logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    })->name('profile.destroy');
});
