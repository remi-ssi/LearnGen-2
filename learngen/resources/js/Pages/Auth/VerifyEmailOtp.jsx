import { Head, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
<<<<<<< HEAD
import { useState } from 'react';

export default function VerifyEmailOtp({ status }) {
	const { post, processing, setData, data } = useForm({
=======

const normalizeOtp = (value) => value.replace(/\D/g, '').slice(0, 6);

export default function VerifyEmailOtp({ status }) {
	const { data, setData, post, processing, errors, transform } = useForm({
>>>>>>> learngen-1/feat/updated-session
		otp: '',
	});

	const submit = (e) => {
		e.preventDefault();
<<<<<<< HEAD
		post(route('verification.verify-otp'));
	};

	const [localOtp, setLocalOtp] = useState('');

	const syncOtp = (value) => {
		setLocalOtp(value);
		setData('otp', value);
=======

		transform((formData) => ({
			otp: normalizeOtp(formData.otp),
		}));

		post(route('verification.verify-otp'), {
			preserveScroll: true,
		});
	};

	const handleOtpChange = (value) => {
		setData('otp', normalizeOtp(value));
	};

	const handleOtpPaste = (e) => {
		e.preventDefault();
		handleOtpChange(e.clipboardData.getData('text'));
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD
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
=======
							autoComplete="one-time-code"
							type="text"
							name="otp"
							value={data.otp}
							onChange={(e) => handleOtpChange(e.target.value)}
							onPaste={handleOtpPaste}
							placeholder="000000"
							className="w-full rounded-xl border border-border-default bg-white/5 px-4 py-[14px] text-center text-sm tracking-[0.35em] text-text-primary outline-none focus:border-accent"
						/>

						{errors.otp && (
							<p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-300">
								{errors.otp}
							</p>
						)}

						<button
							type="submit"
							disabled={processing || data.otp.length !== 6}
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD

=======
>>>>>>> learngen-1/feat/updated-session
