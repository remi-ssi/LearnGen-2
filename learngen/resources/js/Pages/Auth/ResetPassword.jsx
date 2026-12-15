import { Head, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';

export default function ResetPassword({ email }) {
	const { data, setData, post, processing, errors } = useForm({
		email: email ?? '',
		otp: '',
		password: '',
		password_confirmation: '',
	});

	const submit = (e) => {
		e.preventDefault();
		post(route('password.otp.store'));
	};

	return (
		<AuthLayout title="Reset Password - LearnGen">
			<Head title="Reset Password" />

			<div className="flex min-h-screen items-center justify-center px-8 py-16 md:px-16">
				<div className="w-full max-w-md rounded-2xl border border-border-default bg-purple-950/20 p-8">
					<h1 className="font-display mb-3 text-3xl tracking-tight text-text-primary">Reset your password</h1>
					<p className="mb-6 text-sm leading-relaxed text-text-muted">
						Enter the 6-digit OTP we emailed you, then choose a new password.
					</p>

					<form onSubmit={submit} className="flex flex-col gap-4">
						<input
							inputMode="numeric"
							pattern="[0-9]*"
							maxLength={6}
							type="text"
							name="otp"
							value={data.otp}
							onChange={(e) => setData('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
							placeholder="000000"
							className="w-full rounded-xl border border-border-default bg-white/5 px-4 py-[14px] text-center text-sm text-text-primary outline-none focus:border-accent"
						/>
						{errors.otp && <div className="text-xs text-red-400">{errors.otp}</div>}

						<InputField
							label="New password"
							id="password"
							type="password"
							value={data.password}
							onChange={(e) => setData('password', e.target.value)}
							autoComplete="new-password"
							error={errors.password}
						/>

						<InputField
							label="Confirm new password"
							id="password_confirmation"
							type="password"
							value={data.password_confirmation}
							onChange={(e) => setData('password_confirmation', e.target.value)}
							autoComplete="new-password"
							error={errors.password_confirmation}
						/>

						<button
							type="submit"
							disabled={processing}
							className="w-full rounded-xl bg-accent py-[14px] text-sm font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{processing ? 'Updating...' : 'Update password'}
						</button>
					</form>
				</div>
			</div>
		</AuthLayout>
	);
}

