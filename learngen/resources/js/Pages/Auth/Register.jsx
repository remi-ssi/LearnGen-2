// resources/js/Pages/Auth/Register.jsx
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';
import { SignupBranding } from '@/Components/AuthBrandingPanel';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';
import { encryptAuthPayload } from '@/lib/authPayloadCipher';

export default function Register() {
  const { props } = usePage();
  const errors = props.errors || {};
  const authCryptoPublicKey = props.authCryptoPublicKey;
  const [data, setData] = useState({
    first_name: '',
    last_name: '',
    middle_name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [processing, setProcessing] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    setProcessing(true);

    try {
      const encryptedPayload = await encryptAuthPayload(authCryptoPublicKey, {
        first_name: data.first_name,
        last_name: data.last_name,
        middle_name: data.middle_name,
        email: data.email,
        password: data.password,
        password_confirmation: data.password_confirmation,
      });

      router.post(route('register'), { encrypted_payload: encryptedPayload }, {
        onFinish: () => {
          setProcessing(false);
          setData((current) => ({
            ...current,
            password: '',
            password_confirmation: '',
          }));
        },
      });
    } catch (error) {
      setProcessing(false);
      throw error;
    }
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
            <Link href={route('home', undefined, false)} className="mb-10 inline-flex items-center gap-2 no-underline md:hidden">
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

            <a
              href={route('auth.google.redirect')}
              className="mb-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-[13px] text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 4 1.5l2.7-2.6C17 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1-.1-1.2H12Z" />
              </svg>
              Continue with Google
            </a>

            <form onSubmit={submit} className="flex flex-col gap-5">
              <InputField label="First Name" id="first_name" value={data.first_name} onChange={(e) => setData((current) => ({ ...current, first_name: e.target.value }))}
                placeholder="Enter your first name"  error={errors.first_name}
              />

              <InputField label="Last Name" id="last_name" value={data.last_name} onChange={(e) => setData((current) => ({ ...current, last_name: e.target.value }))}
                placeholder="Enter your last name" error={errors.last_name}
              />

              <InputField  label="Middle Name (Optional)" id="middle_name" value={data.middle_name} onChange={(e) => setData((current) => ({ ...current, middle_name: e.target.value }))}
                placeholder="Enter your middle name"  error={errors.middle_name} required={false}
              />

              <InputField label="Email" id="email" type="email" value={data.email} onChange={(e) => setData((current) => ({ ...current, email: e.target.value }))} placeholder="Enter your email"
                autoComplete="email" error={errors.email}
              />

              <InputField label="Password" id="password" type="password" value={data.password} onChange={(e) => setData((current) => ({ ...current, password: e.target.value }))}
                placeholder="Create a password" autoComplete="new-password" error={errors.password}
              />

              <p className="-mt-3 text-xs text-text-faint">Use at least 8 characters, including uppercase, lowercase, and a number.</p>
              

              <InputField label="Confirm Password" id="password_confirmation" type="password" value={data.password_confirmation}
                onChange={(e) => setData((current) => ({ ...current, password_confirmation: e.target.value }))} placeholder="Confirm your password" autoComplete="new-password" error={errors.password_confirmation}
              />

              <button type="submit" disabled={processing} className="mt-3 w-full rounded-xl bg-accent py-[15px] text-[15px] font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60" >
                {processing ? 'Creating account...' : 'Sign up'}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-text-faint">By signing up you agree to our{' '}
              <a href="#" className="text-accent">Terms</a> {' & '}
              <a href="#" className="text-accent">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}