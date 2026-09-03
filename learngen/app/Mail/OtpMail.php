<?php

namespace App\Mail;

use App\Services\OtpService;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $otp,
        public readonly string $purpose = OtpService::PURPOSE_EMAIL_VERIFICATION,
        public readonly ?string $recipientName = null,
        public readonly int $expiresMinutes = 10,
    ) {}

    public function envelope(): Envelope
    {
        $subject = $this->purpose === OtpService::PURPOSE_PASSWORD_RESET
            ? 'Reset your LearnGen password'
            : 'Verify your LearnGen email';

        return new Envelope(
            subject: $subject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.otp',
            with: [
                'badge' => $this->purpose === OtpService::PURPOSE_PASSWORD_RESET
                    ? 'Password reset'
                    : 'Email verification',
                'headline' => $this->purpose === OtpService::PURPOSE_PASSWORD_RESET
                    ? 'Reset your password'
                    : 'Verify your email',
                'intro' => $this->purpose === OtpService::PURPOSE_PASSWORD_RESET
                    ? 'Enter this code on the password reset page to choose a new password.'
                    : 'Enter this code on the verification page to confirm your email address.',
                'greetingName' => $this->recipientName,
                'codeLabel' => $this->purpose === OtpService::PURPOSE_PASSWORD_RESET
                    ? 'Your reset code'
                    : 'Your verification code',
            ],
        );
    }
}
