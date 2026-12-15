<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

class BrevoApiTransport extends AbstractTransport
{
    private const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

    public function __construct(
        private readonly string $apiKey,
    ) {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if (trim($this->apiKey) === '') {
            throw new TransportException('Brevo API key is not configured. Set BREVO_API_KEY in your environment.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $fromAddresses = $email->getFrom();
        $sender = ! empty($fromAddresses)
            ? $this->formatAddress($fromAddresses[0])
            : array_filter([
                'email' => (string) config('mail.from.address'),
                'name' => (string) config('mail.from.name'),
            ], fn (string $v): bool => $v !== '');

        $payload = [
            'sender' => $sender,
            'to' => array_map(fn (Address $address): array => $this->formatAddress($address), $email->getTo()),
            'subject' => (string) $email->getSubject(),
        ];

        $cc = $email->getCc();
        if (! empty($cc)) {
            $payload['cc'] = array_map(fn (Address $address): array => $this->formatAddress($address), $cc);
        }

        $bcc = $email->getBcc();
        if (! empty($bcc)) {
            $payload['bcc'] = array_map(fn (Address $address): array => $this->formatAddress($address), $bcc);
        }

        $replyTo = $email->getReplyTo();
        if (! empty($replyTo)) {
            $payload['replyTo'] = $this->formatAddress($replyTo[0]);
        }

        $htmlBody = $email->getHtmlBody();
        if (is_string($htmlBody) && $htmlBody !== '') {
            $payload['htmlContent'] = $htmlBody;
        }

        $textBody = $email->getTextBody();
        if (is_string($textBody) && $textBody !== '') {
            $payload['textContent'] = $textBody;
        }

        $response = Http::withHeaders([
            'api-key' => $this->apiKey,
            'accept' => 'application/json',
        ])
            ->timeout(15)
            ->post(self::ENDPOINT, $payload);

        if (! $response->successful()) {
            throw new TransportException(
                sprintf('Brevo API request failed (%d): %s', $response->status(), $response->body())
            );
        }
    }

    /**
     * @return array{email: string, name?: string}
     */
    private function formatAddress(Address $address): array
    {
        $formatted = ['email' => $address->getAddress()];

        if ($address->getName() !== '') {
            $formatted['name'] = $address->getName();
        }

        return $formatted;
    }

    public function __toString(): string
    {
        return 'brevo';
    }
}
