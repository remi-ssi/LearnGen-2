<?php

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Validation\Rules\Password;

Route::middleware('guest')->group(function () {
	Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
	Route::post('/login', function (Request $request) {
		$credentials = $request->validate([
			'email' => ['required', 'string', 'email', 'lowercase'],
			'password' => ['required', 'string'],
			'remember' => ['sometimes', 'boolean'],
		]);

		$email = Str::lower($credentials['email']);

		if (! Auth::attempt([
			'email' => $email,
			'password' => $credentials['password'],
		], $request->boolean('remember'))) {
			throw ValidationException::withMessages([
				'email' => __('auth.failed'),
			]);
		}

		$request->session()->regenerate();

		return redirect()->intended(route('dashboard'));
	})->middleware('throttle:login')->name('login.store');

	Route::get('/register', fn () => Inertia::render('Auth/Register'))->name('register');
	Route::post('/register', function (Request $request) {
		$data = $request->validate([
			'first_name' => ['required', 'string', 'max:100'],
			'last_name' => ['required', 'string', 'max:100'],
			'middle_name' => ['nullable', 'string', 'max:100'],
			'email' => ['required', 'string', 'email', 'lowercase', 'max:255', 'unique:users,email'],
			'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()],
		]);

		$user = User::create([
			'first_name' => $data['first_name'],
			'last_name' => $data['last_name'],
			'middle_name' => $data['middle_name'] ?? null,
			'email' => Str::lower($data['email']),
			'password' => $data['password'],
		]);

		Auth::login($user);
		$request->session()->regenerate();

		return redirect()->route('dashboard');
	})->middleware('throttle:register')->name('register.store');
});

Route::middleware('auth')->group(function () {
	Route::post('/logout', function (Request $request) {
		Auth::logout();

		$request->session()->invalidate();
		$request->session()->regenerateToken();

		return redirect('/');
	})->name('logout');
});
