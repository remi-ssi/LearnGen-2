import { Head, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import { useState } from 'react';

export default function VerifyEmailOtp({ status }) {
	const { post, processing, setData, data } = useForm({
		otp: '',
	});

	const submit = (e) => {
		e.preventDefault();
		post(route('verification.verify-otp'));
	};

	const [localOtp, setLocalOtp] = useState('');

	const syncOtp = (value) => {
		setLocalOtp(value);
		setData('otp', value);
	};

	return (
		<AuthLayout title="Verify Code - LearnGen">
			<Head title="Verify Code" />

			<div className="flex min-h-screen items-center justify-center px-8 py-16 md:px-16">
				<div className="w-full max-w-md rounded-2xl border border-border-default bg-purple-950/20 p-8">
					<h1 className="font-display mb-3 text-3xl tracking-tight text-text-primary">Verify your email</h1>
					<p className="mb-6 text-sm leading-relaxed text-text-muted">
						Enter the 6-digit verification code we emailed you.
					</p>

					{status === 'verification-code-sent' && (
						<p className="mb-5 rounded-lg border border-green-400/30 bg-green-400/10 px-3 py-2 text-sm text-green-300">
							A new code has been sent.
						</p>
					)}

					<form onSubmit={submit} className="flex flex-col gap-4">
						<input
							inputMode="numeric"
							pattern="[0-9]*"
							maxLength={6}
							type="text"
							name="otp"
							value={localOtp}
							onChange={(e) => syncOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
							placeholder="000000"
							className="w-full rounded-xl border border-border-default bg-white/5 px-4 py-[14px] text-center text-sm text-text-primary outline-none focus:border-accent"
						/>

						<button
							type="submit"
							disabled={processing}
							className="w-full rounded-xl bg-accent py-[14px] text-sm font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{processing ? 'Verifying...' : 'Verify code'}
						</button>

						<button
							type="button"
							onClick={() => post(route('verification.send'))}
							disabled={processing}
							className="w-full rounded-xl border border-border-default bg-white/5 py-[14px] text-sm font-medium text-text-primary transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
						>
							Resend code
						</button>
					</form>
				</div>
			</div>
		</AuthLayout>
	);
}

