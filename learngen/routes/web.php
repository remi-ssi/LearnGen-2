<?php

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/**
 * Public Routes
 */
Route::get('/', function () {
    return Inertia::render('Index', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
})->name('home');

/**
 * Authentication Routes (guest-only)
 */
require __DIR__.'/auth.php';

/**
 * Authenticated Routes (auth + verified required)
 */
require __DIR__.'/authenticated.php';
