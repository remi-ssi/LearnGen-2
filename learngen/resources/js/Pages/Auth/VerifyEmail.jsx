import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';

export default function VerifyEmail({ status }) {
	const { post, processing } = useForm({});

	const submit = (e) => {
		e.preventDefault();
		post(route('verification.send'));
	};

	return (
		<AuthLayout title="Verify Email - LearnGen">
			<Head title="Verify Email" />

			<div className="flex min-h-screen items-center justify-center px-8 py-16 md:px-16">
				<div className="w-full max-w-md rounded-2xl border border-border-default bg-purple-950/20 p-8">
					<h1 className="font-display mb-3 text-3xl tracking-tight text-text-primary">Verify your email</h1>
					<p className="mb-6 text-sm leading-relaxed text-text-muted">
						Thanks for signing up. Please verify your email address from the link we sent before continuing.
					</p>

					{status === 'verification-link-sent' && (
						<p className="mb-5 rounded-lg border border-green-400/30 bg-green-400/10 px-3 py-2 text-sm text-green-300">
							A new verification link has been sent.
						</p>
					)}

					<form onSubmit={submit} className="flex flex-col gap-4">
						<button
							type="submit"
							disabled={processing}
							className="w-full rounded-xl bg-accent py-[14px] text-sm font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{processing ? 'Sending...' : 'Resend verification email'}
						</button>

						<Link
							href={route('logout')}
							method="post"
							as="button"
							className="text-center text-sm text-text-muted underline hover:text-text-primary"
						>
							Log out
						</Link>
					</form>
				</div>
			</div>
		</AuthLayout>
	);
}
