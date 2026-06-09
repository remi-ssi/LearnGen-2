@php
    $formattedOtp = strlen($otp) === 6
        ? substr($otp, 0, 3).' '.substr($otp, 3, 3)
        : $otp;
@endphp

<x-emails.layout :title="$headline . ' - ' . config('app.name')">
    <tr>
        <td style="padding-bottom: 28px;" align="center">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                    <td style="padding-right: 10px; vertical-align: middle;">
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width: 32px; height: 32px;">
                            <tr>
                                <td align="center" valign="middle" style="width: 32px; height: 32px; background-color: #2a1040; border: 1px solid rgba(224, 200, 255, 0.25); border-radius: 8px;">
                                    <span style="display: inline-block; width: 8px; height: 8px; background-color: #E0C8FF; border-radius: 50%; font-size: 0; line-height: 0;">&nbsp;</span>
                                </td>
                            </tr>
                        </table>
                    </td>
                    <td style="vertical-align: middle; font-family: Georgia, 'Times New Roman', serif; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; color: #E0C8FF;">
                        Learn<span style="color: #9B6FD4;">Gen</span>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    <tr>
        <td style="background-color: #1a0d2e; border: 1px solid rgba(224, 200, 255, 0.12); border-radius: 20px; overflow: hidden;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                    <td style="height: 4px; background-color: #9B6FD4; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
                <tr>
                    <td style="padding: 40px 36px 36px;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                            <tr>
                                <td style="padding-bottom: 18px;">
                                    <span style="display: inline-block; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: #9B6FD4; border: 1px solid rgba(155, 111, 212, 0.30); padding: 5px 12px; border-radius: 20px;">
                                        {{ $badge }}
                                    </span>
                                </td>
                            </tr>

                            <tr>
                                <td style="padding-bottom: 10px; font-family: Georgia, 'Times New Roman', serif; font-size: 28px; line-height: 1.2; font-weight: 700; letter-spacing: -0.5px; color: #E0C8FF;">
                                    {{ $headline }}
                                </td>
                            </tr>

                            <tr>
                                <td style="padding-bottom: 28px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 15px; line-height: 1.65; color: rgba(224, 200, 255, 0.55);">
                                    @if (! empty($greetingName))
                                        Hi {{ $greetingName }},
                                    @else
                                        Hello,
                                    @endif
                                    {{ $intro }}
                                </td>
                            </tr>

                            <tr>
                                <td align="center" style="padding-bottom: 28px;">
                                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width: 100%; max-width: 320px;">
                                        <tr>
                                            <td align="center" style="background-color: #2a1040; border: 1px solid rgba(155, 111, 212, 0.35); border-radius: 16px; padding: 24px 20px;">
                                                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: rgba(224, 200, 255, 0.45); margin-bottom: 12px;">
                                                    {{ $codeLabel }}
                                                </div>
                                                <div style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: 700; letter-spacing: 10px; color: #E0C8FF; line-height: 1;">
                                                    {{ $formattedOtp }}
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <tr>
                                <td style="padding-bottom: 18px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 13px; line-height: 1.6; color: rgba(224, 200, 255, 0.45);">
                                    This code expires in <span style="color: #C9A0F0; font-weight: 600;">{{ $expiresMinutes }} minutes</span>. If you did not request this email, you can safely ignore it.
                                </td>
                            </tr>

                            <tr>
                                <td style="border-top: 1px solid rgba(224, 200, 255, 0.08); padding-top: 18px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 12px; line-height: 1.6; color: rgba(224, 200, 255, 0.30);">
                                    For your security, never share this code with anyone. LearnGen will never ask for it by phone or message.
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</x-emails.layout>
