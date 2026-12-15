
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useMemo } from 'react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';
import { router } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
	const { data, setData, post, processing, errors } = useForm({
		email: '',
	});

	useEffect(() => {
		// no-op; placeholder for potential status handling
	}, [status]);

	const submit = (e) => {
		e.preventDefault();
		post(route('password.email'));
	};

	return (
		<AuthLayout title="Forgot Password - LearnGen">
			<Head title="Forgot Password" />

			<div className="flex min-h-screen items-center justify-center px-8 py-16 md:px-16">
				<div className="w-full max-w-md rounded-2xl border border-border-default bg-purple-950/20 p-8">
					<h1 className="font-display mb-3 text-3xl tracking-tight text-text-primary">Forgot your password?</h1>
					<p className="mb-6 text-sm leading-relaxed text-text-muted">
						Enter your email address and we’ll send a 6-digit OTP.
					</p>

					{status === 'password-reset-success' && (
						<p className="mb-5 rounded-lg border border-green-400/30 bg-green-400/10 px-3 py-2 text-sm text-green-300">
							Check your inbox for the OTP.
						</p>
					)}

					<form onSubmit={submit} className="flex flex-col gap-4">
						<InputField
							label="Email"
							id="email"
							type="email"
							value={data.email}
							onChange={(e) => setData('email', e.target.value)}
							placeholder="Enter your email"
							autoComplete="email"
							error={errors.email}
						/>

						<button
							type="submit"
							disabled={processing}
							className="w-full rounded-xl bg-accent py-[14px] text-sm font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{processing ? 'Sending...' : 'Send OTP'}
						</button>
					</form>
				</div>
			</div>
		</AuthLayout>
	);
}

