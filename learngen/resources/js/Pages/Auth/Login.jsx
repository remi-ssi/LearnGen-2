<<<<<<< HEAD
// resources/js/Pages/Auth/Login.jsx
=======
>>>>>>> learngen-1/feat/updated-session
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';
import { LoginBranding } from '@/Components/AuthBrandingPanel';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';
import { encryptAuthPayload } from '@/lib/authPayloadCipher';

export default function Login({ status, canResetPassword }) {
  const { props } = usePage();
  const errors = props.errors || {};
  const authCryptoPublicKey = props.authCryptoPublicKey;
  const [data, setData] = useState({
    email: '',
    password: '',
  });
  const [processing, setProcessing] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      const encryptedPayload = await encryptAuthPayload(authCryptoPublicKey, {
        email: data.email,
        password: data.password,
      });

      router.post(route('login'), { encrypted_payload: encryptedPayload }, {
        replace: true,
        onFinish: () => {
          setProcessing(false);
          setData((current) => ({ ...current, password: '' }));
        },
      });
    } catch (error) {
      setProcessing(false);
      throw error;
    }
  };

  return (
    <AuthLayout title="Sign In — LearnGen">
<<<<<<< HEAD
      <div className="grid min-h-screen w-full grid-cols-1 md:grid-cols-2">
        {/*left*/}
        <LoginBranding />

        {/* Right */}
        <div className="flex flex-col items-center justify-center px-8 py-16 md:px-16">
          <div className="w-full max-w-sm">
            {/* Mobile logo */}
            <Link href={route('home', undefined, false)} className="mb-10 inline-flex items-center gap-2 no-underline md:hidden">
              <CubeLogoSmall size={22} />
              <span className="font-display text-lg font-bold tracking-tight text-text-primary">Learn<span className="text-accent">Gen</span></span>
            </Link>

            <p className="mb-3 text-[11px] uppercase tracking-[3px] text-accent">Welcome back</p>

            <h1 className="font-display mb-2 text-4xl leading-tight tracking-[-1.5px] text-text-primary">Sign in</h1>

            <p className="mb-9 text-sm text-text-muted">Don't have an account?{' '}<Link href={route('register')} className="text-accent hover:underline">Register now</Link>
=======
      <div className="grid min-h-[calc(100vh-64px)] w-full grid-cols-1 md:grid-cols-2">
        {/* Left — Branding panel */}
        <LoginBranding />

        {/* Right — Login Form */}
        <div className="flex flex-col items-center justify-center px-6 py-12 md:px-16 w-full max-w-lg mx-auto">
          <div className="w-full max-w-sm">
            {/* Mobile logo */}
            <Link href={route('home', undefined, false)} className="mb-8 inline-flex items-center gap-2 no-underline md:hidden">
              <CubeLogoSmall size={22} />
              <span className="font-display text-lg font-bold tracking-tight text-brand-pale">Learn<span className="text-brand-accent">Gen</span></span>
            </Link>

            <p className="mb-2 text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">Welcome back</p>

            <h1 className="font-display mb-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-pale">Sign in</h1>

            <p className="mb-8 text-xs sm:text-sm text-brand-pale/50 font-medium">
              Don't have an account?{' '}
              <Link href={route('register')} className="text-brand-accent hover:text-brand-light font-bold hover:underline">Register now</Link>
>>>>>>> learngen-1/feat/updated-session
            </p>

            <a
              href={route('auth.google.redirect')}
<<<<<<< HEAD
              className="mb-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-[13px] text-sm font-medium text-slate-700 transition hover:bg-slate-50"
=======
              className="mb-6 flex w-full items-center justify-center gap-3 rounded-2xl border border-brand-pale/10 bg-brand-surface/20 px-4 py-[13px] text-sm font-semibold text-brand-pale transition duration-300 hover:bg-brand-surface/35 hover:border-brand-accent/20 no-underline shadow-sm"
>>>>>>> learngen-1/feat/updated-session
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 4 1.5l2.7-2.6C17 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1-.1-1.2H12Z" />
              </svg>
              Continue with Google
            </a>

            {status && (
<<<<<<< HEAD
              <div className="mb-6 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-text-secondary">{status}</div>
            )}

            <form onSubmit={submit} className="flex flex-col gap-5">
                <InputField label="Email" id="email" type="email" value={data.email} onChange={(e) => setData((current) => ({ ...current, email: e.target.value }))} placeholder="Enter your email" autoComplete="username" error={errors.email}/>

              <InputField label="Password" id="password" type="password" value={data.password} onChange={(e) => setData((current) => ({ ...current, password: e.target.value }))}
                  placeholder="Enter your password" autoComplete="current-password" error={errors.password}
                  rightLabel={ canResetPassword && (
                    <Link href={route('password.request')} className="text-xs text-accent hover:underline">Forgot password?</Link>
                  )
                }
              />
              <button
                type="submit"
                disabled={processing}
                className="mt-1 w-full rounded-xl bg-accent py-[15px] text-[15px] font-medium text-white transition-colors bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
=======
              <div className="mb-6 rounded-2xl border border-brand-accent/20 bg-brand-accent/5 px-4 py-3 text-xs sm:text-sm text-brand-pale/80 font-bold">{status}</div>
            )}

            <form onSubmit={submit} className="flex flex-col gap-5">
              <InputField 
                label="Email" 
                id="email" 
                type="email" 
                value={data.email} 
                onChange={(e) => setData((current) => ({ ...current, email: e.target.value }))} 
                placeholder="Enter your email" 
                autoComplete="username" 
                error={errors.email}
              />

              <InputField 
                label="Password" 
                id="password" 
                type="password" 
                value={data.password} 
                onChange={(e) => setData((current) => ({ ...current, password: e.target.value }))}
                placeholder="Enter your password" 
                autoComplete="current-password" 
                error={errors.password}
                rightLabel={canResetPassword && (
                  <Link href={route('password.request')} className="text-xs font-bold text-brand-accent hover:text-brand-light hover:underline">Forgot password?</Link>
                )}
              />
              
              <button
                type="submit"
                disabled={processing}
                className="mt-2 w-full rounded-2xl bg-brand-accent hover:bg-brand-light text-brand-deeper py-3.5 text-sm font-bold transition-all duration-300 shadow-[0_0_15px_rgba(155,111,212,0.3)] disabled:cursor-not-allowed disabled:opacity-60 hover:-translate-y-0.5"
>>>>>>> learngen-1/feat/updated-session
              >
                {processing ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

<<<<<<< HEAD
            <p className="mt-8 text-center text-xs text-text-faint">
              By signing in you agree to our{' '}
              <a href="#" className="text-accent">Terms</a> {' & '}
              <a href="#" className="text-accent">Privacy Policy</a>
=======
            <p className="mt-8 text-center text-xs text-brand-pale/35 font-medium leading-relaxed">
              By signing in you agree to our{' '}
              <a href="#" className="text-brand-accent hover:text-brand-light font-semibold no-underline">Terms</a> {' & '}
              <a href="#" className="text-brand-accent hover:text-brand-light font-semibold no-underline">Privacy Policy</a>
>>>>>>> learngen-1/feat/updated-session
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}