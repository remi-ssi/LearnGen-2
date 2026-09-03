<?php

namespace App\Models;

<<<<<<< HEAD
=======
use App\Mail\OtpMail;
use App\Services\OtpService;
>>>>>>> learngen-1/feat/updated-session
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
<<<<<<< HEAD
=======
use Illuminate\Support\Facades\Mail;
>>>>>>> learngen-1/feat/updated-session
use Illuminate\Support\Facades\Schema;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected static ?bool $hasLegacyNameColumn = null;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'locked_until' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function clearLoginLockout(): void
    {
        $this->forceFill([
            'failed_login_attempts' => 0,
            'locked_until' => null,
        ])->save();
    }

    public function unlockExpiredLoginLockout(): void
    {
        if ($this->locked_until === null) {
            return;
        }

        if (Carbon::parse($this->locked_until)->isFuture()) {
            return;
        }

        $this->clearLoginLockout();
    }

    public function isLoginLocked(): bool
    {
        return $this->locked_until !== null && Carbon::parse($this->locked_until)->isFuture();
    }

<<<<<<< HEAD
=======
    public function sendEmailVerificationNotification(): void
    {
        $otp = app(OtpService::class)->issue($this, OtpService::PURPOSE_EMAIL_VERIFICATION);

        Mail::to($this->email)->send(new OtpMail(
            otp: $otp,
            purpose: OtpService::PURPOSE_EMAIL_VERIFICATION,
            recipientName: $this->first_name,
        ));
    }

>>>>>>> learngen-1/feat/updated-session
    public function recordFailedLoginAttempt(int $maxAttempts = 3, int $lockoutMinutes = 60): void
    {
        $attempts = (int) $this->failed_login_attempts + 1;

        if ($attempts >= $maxAttempts) {
            $this->forceFill([
                'failed_login_attempts' => 0,
                'locked_until' => now()->addMinutes($lockoutMinutes),
            ])->save();

            return;
        }

        $this->forceFill([
            'failed_login_attempts' => $attempts,
        ])->save();
    }

    protected static function booted(): void
    {
        static::creating(function (self $user): void {
            $hasLegacyNameColumn = self::$hasLegacyNameColumn
                ??= Schema::hasColumn($user->getTable(), 'name');

            if (! $hasLegacyNameColumn || ! empty($user->name)) {
                return;
            }

            $fullName = trim(implode(' ', array_filter([
                $user->first_name,
                $user->last_name,
            ])));

            $user->name = $fullName !== '' ? $fullName : 'User';
        });
    }
}
