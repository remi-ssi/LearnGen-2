<?php

use App\Mail\TestEmail;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Index', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/testroute', function () {
    $name = 'Try';

    Mail::to('bernadettetormo@gmail.com')->send(new TestEmail($name));

    return 'Test email sent.';
});



Route::middleware(['auth', 'verified'])->group(function () {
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

    Route::get('/settings', function () {
        return Inertia::render('Dashboard');
    })->name('settings');

    Route::get('/profile', function () {
        return Inertia::render('Dashboard');
    })->name('profile');
});

require __DIR__.'/auth.php';
