// resources/js/Pages/Auth/Login.jsx
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';
import Checkbox from '@/Components/Checkbox';
import { LoginBranding } from '@/Components/AuthBrandingPanel';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';

export default function Login({ status, canResetPassword }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const submit = (e) => {
    e.preventDefault();
    post(route('login.store'), {
      onFinish: () => reset('password'),
    });
  };

  return (
    <AuthLayout title="Sign In — LearnGen">
      <div className="grid min-h-screen w-full grid-cols-1 md:grid-cols-2">
        {/*left*/}
        <LoginBranding />

        {/* Right */}
        <div className="flex flex-col items-center justify-center px-8 py-16 md:px-16">
          <div className="w-full max-w-sm">
            {/* Mobile logo */}
            <Link href="/" className="mb-10 inline-flex items-center gap-2 no-underline md:hidden">
              <CubeLogoSmall size={22} />
              <span className="font-display text-lg font-bold tracking-tight text-text-primary">
                Learn<span className="text-accent">Gen</span>
              </span>
            </Link>

            <p className="mb-3 text-[11px] uppercase tracking-[3px] text-accent">
              Welcome back
            </p>

            <h1 className="font-display mb-2 text-4xl leading-tight tracking-[-1.5px] text-text-primary">
              Sign in
            </h1>

            <p className="mb-9 text-sm text-text-muted">
              Don't have an account?{' '}
              <Link href={route('register')} className="text-accent hover:underline">
                Register now
              </Link>
            </p>

            {status && (
              <div className="mb-6 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-text-secondary">
                {status}
              </div>
            )}

            <form onSubmit={submit} className="flex flex-col gap-5">
              <InputField
                label="Email"
                id="email"
                type="email"
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                placeholder="Enter your email"
                autoComplete="username"
                error={errors.email}
              />

              <InputField
                label="Password"
                id="password"
                type="password"
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                error={errors.password}
                rightLabel={
                  canResetPassword && (
                    <Link
                      href={route('password.request')}
                      className="text-xs text-accent hover:underline"
                    >
                      Forgot password?
                    </Link>
                  )
                }
              />
              <button
                type="submit"
                disabled={processing}
                className="mt-1 w-full rounded-xl bg-accent py-[15px] text-[15px] font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-text-faint">
              By signing in you agree to our{' '}
              <a href="#" className="text-accent">Terms</a> {' & '}
              <a href="#" className="text-accent">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}