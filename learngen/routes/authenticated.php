<?php

use App\Http\Controllers\PromptController;
use App\Http\Controllers\SessionController;
<<<<<<< HEAD
=======
use Illuminate\Support\Facades\Auth;
>>>>>>> learngen-1/feat/updated-session
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'verified', 'check.session.expiry'])->group(function () {
<<<<<<< HEAD
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');
=======
    Route::get('/dashboard', [SessionController::class, 'dashboard'])->name('dashboard');
>>>>>>> learngen-1/feat/updated-session

    Route::get('/library', [SessionController::class, 'library'])->name('library');
    Route::get('/history', [SessionController::class, 'history'])->name('history');

<<<<<<< HEAD
    Route::get('/sessions', function () {
        return Inertia::render('Sessions');
    })->name('sessions');
=======
    Route::get('/sessions', [SessionController::class, 'index'])->name('sessions');
>>>>>>> learngen-1/feat/updated-session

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

<<<<<<< HEAD
    Route::post('/session/{session}/complete', [SessionController::class, 'complete'])
        ->name('session.complete');

=======
    Route::get('/session/generation/{jobId}/status', [SessionController::class, 'generationStatus'])
        ->name('session.generation.status');

    Route::post('/session/{session}/complete', [SessionController::class, 'complete'])
        ->name('session.complete');

    Route::post('/session/{session}/terminate', [SessionController::class, 'terminate'])
        ->name('session.terminate');

    Route::delete('/session/{session}', [SessionController::class, 'destroy'])
        ->name('session.destroy');

    Route::post('/session/{session}/leitner/progress', [SessionController::class, 'saveProgress'])
        ->name('session.leitner.saveProgress');

    Route::post('/session/{session}/pomodoro/progress', [SessionController::class, 'savePomodoroProgress'])
        ->name('session.pomodoro.saveProgress');

>>>>>>> learngen-1/feat/updated-session
    Route::post('/prompt/generate', [PromptController::class, 'generate'])
        ->name('prompt.generate');

    Route::get('/settings', function () {
        return Inertia::render('Dashboard');
    })->name('settings');

<<<<<<< HEAD
    Route::get('/profile', function () {
        return Inertia::render('Dashboard');
    })->name('profile');
=======
    Route::get('/profile', function (Illuminate\Http\Request $request) {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => false,
            'status'          => session('status'),
            'user'            => $request->user(),
        ]);
    })->name('profile');

    Route::patch('/profile', function (Illuminate\Http\Request $request) {
        $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name'  => ['required', 'string', 'max:100'],
            'email'      => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $request->user()->id],
        ]);

        $request->user()->update([
            'first_name' => $request->first_name,
            'last_name'  => $request->last_name,
            'email'      => $request->email,
        ]);

        return back()->with('status', 'profile-updated');
    })->name('profile.update');

    Route::delete('/profile', function (Illuminate\Http\Request $request) {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    })->name('profile.destroy');
>>>>>>> learngen-1/feat/updated-session
});
