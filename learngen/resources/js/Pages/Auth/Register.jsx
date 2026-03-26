// resources/js/Pages/Auth/Register.jsx
import { Head, Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';
import { SignupBranding } from '@/Components/AuthBrandingPanel';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';

export default function Register() {
  const { data, setData, post, processing, errors } = useForm({
    first_name: '',
    last_name: '',
    middle_name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const submit = (e) => {
    e.preventDefault();
    post(route('register.store'));
  };

  return (
    <AuthLayout title="Sign Up — LearnGen">
      <div className="grid min-h-screen w-full grid-cols-1 md:grid-cols-2">
        {/* Left — Branding */}
        <SignupBranding />

        {/* Right — Form */}
        <div className="flex flex-col items-center justify-center px-8 py-16 md:px-16">
          <div className="w-full max-w-sm">
            {/* Mobile logo */}
            <Link href="/" className="mb-10 inline-flex items-center gap-2 no-underline md:hidden">
              <CubeLogoSmall size={22} />
              <span className="font-display text-lg font-bold tracking-tight text-text-primary">
                Learn<span className="text-accent">Gen</span>
              </span>
            </Link>

            <p className="mb-3 text-[11px] uppercase tracking-[3px] text-accent">Join now</p>

            <h1 className="font-display mb-2 text-4xl leading-tight tracking-[-1.5px] text-text-primary">Create account</h1>

            <p className="mb-9 text-sm text-text-muted">Already have an account?{' '}
              <Link href={route('login')} className="text-accent hover:underline">Sign in</Link>
            </p>

            <form onSubmit={submit} className="flex flex-col gap-5">
              <InputField
                label="First Name"
                id="first_name"
                value={data.first_name}
                onChange={(e) => setData('first_name', e.target.value)}
                placeholder="Enter your first name"
                error={errors.first_name}
              />

              <InputField
                label="Last Name"
                id="last_name"
                value={data.last_name}
                onChange={(e) => setData('last_name', e.target.value)}
                placeholder="Enter your last name"
                error={errors.last_name}
              />

              <InputField
                label="Middle Name (Optional)"
                id="middle_name"
                value={data.middle_name}
                onChange={(e) => setData('middle_name', e.target.value)}
                placeholder="Enter your middle name"
                error={errors.middle_name}
                required={false}
              />

              <InputField label="Email" id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="Enter your email"
                autoComplete="email" error={errors.email}
              />

              <InputField label="Password" id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)}
                placeholder="Create a password" autoComplete="new-password" error={errors.password}
              />

              <p className="-mt-3 text-xs text-text-faint">
                Use at least 8 characters, including uppercase, lowercase, and a number.
              </p>

              <InputField label="Confirm Password" id="password_confirmation" type="password" value={data.password_confirmation}
                onChange={(e) => setData('password_confirmation', e.target.value)} placeholder="Confirm your password"
                autoComplete="new-password" error={errors.password_confirmation}
              />

              <button
                type="submit"
                disabled={processing}
                className="mt-3 w-full rounded-xl bg-accent py-[15px] text-[15px] font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? 'Creating account...' : 'Sign up'}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-text-faint">
              By signing up you agree to our{' '}
              <a href="#" className="text-accent">Terms</a> {' & '}
              <a href="#" className="text-accent">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}