<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>{{ $title ?? config('app.name') }}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0f0820; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0f0820;">
        <tr>
            <td align="center" style="padding: 40px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px;">
                    {{ $slot }}
                </table>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; margin-top: 24px;">
                    <tr>
                        <td align="center" style="padding: 0 8px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 12px; line-height: 1.6; color: rgba(224, 200, 255, 0.35);">
                            &copy; {{ date('Y') }} {{ config('app.name') }}. Knowledge, structured.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
