<?php

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Validation\Rules\Password;

Route::middleware('guest')->group(function () {
	Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
	Route::post('/login', function (Request $request) {
		$credentials = $request->validate([
			'email' => ['required', 'string', 'email'],
			'password' => ['required', 'string'],
			'remember' => ['sometimes', 'boolean'],
		]);

		if (! Auth::attempt([
			'email' => $credentials['email'],
			'password' => $credentials['password'],
		], $request->boolean('remember'))) {
			throw ValidationException::withMessages([
				'email' => __('auth.failed'),
			]);
		}

		$request->session()->regenerate();

		return redirect()->intended('/');
	})->name('login.store');

	Route::get('/register', fn () => Inertia::render('Auth/Register'))->name('register');
	Route::post('/register', function (Request $request) {
		$data = $request->validate([
			'name' => ['required', 'string', 'max:255'],
			'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
			'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers(),],
		]);

		$user = User::create([
			'name' => $data['name'],
			'email' => $data['email'],
			'password' => $data['password'],
		]);

		Auth::login($user);
		$request->session()->regenerate();

		return redirect('/');
	})->name('register.store');
});

Route::middleware('auth')->group(function () {
	Route::post('/logout', function (Request $request) {
		Auth::logout();

		$request->session()->invalidate();
		$request->session()->regenerateToken();

		return redirect('/');
	})->name('logout');
});
