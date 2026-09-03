<<<<<<< HEAD
// resources/js/Pages/Auth/Register.jsx
=======
>>>>>>> learngen-1/feat/updated-session
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AuthLayout from '@/Layouts/AuthLayout';
import InputField from '@/Components/InputField';
import { SignupBranding } from '@/Components/AuthBrandingPanel';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';
import { encryptAuthPayload } from '@/lib/authPayloadCipher';

const namePattern = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const gmailPattern = /^[^\s@]+@gmail\.com$/i;

export default function Register() {
  const { props } = usePage();
  const errors = props.errors || {};
  const authCryptoPublicKey = props.authCryptoPublicKey;
  const [data, setData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [localErrors, setLocalErrors] = useState({});
  const [processing, setProcessing] = useState(false);

  const validateForm = () => {
    const nextErrors = {};

    if (!data.first_name.trim()) {
      nextErrors.first_name = 'First name is required.';
    } else if (!namePattern.test(data.first_name.trim())) {
      nextErrors.first_name = 'First name can only contain letters and spaces.';
    }

    if (!data.last_name.trim()) {
      nextErrors.last_name = 'Last name is required.';
    } else if (!namePattern.test(data.last_name.trim())) {
      nextErrors.last_name = 'Last name can only contain letters and spaces.';
    }

    if (!data.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!gmailPattern.test(data.email.trim())) {
      nextErrors.email = 'Email must end with @gmail.com.';
    }

    if (!data.password) {
      nextErrors.password = 'Password is required.';
    } else if (!passwordPattern.test(data.password)) {
      nextErrors.password = 'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character.';
    }

    if (!data.password_confirmation) {
      nextErrors.password_confirmation = 'Please confirm your password.';
    } else if (data.password !== data.password_confirmation) {
      nextErrors.password_confirmation = 'Passwords do not match.';
    }

    return nextErrors;
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;

    setData((current) => ({ ...current, [field]: value }));
    setLocalErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[field];

      return nextErrors;
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    const nextErrors = validateForm();

    if (Object.keys(nextErrors).length > 0) {
      setLocalErrors(nextErrors);
      return;
    }

    setProcessing(true);
    setLocalErrors({});

    try {
      const encryptedPayload = await encryptAuthPayload(authCryptoPublicKey, {
        first_name: data.first_name,
        last_name: data.last_name,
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
<<<<<<< HEAD
      <div className="grid min-h-screen w-full grid-cols-1 md:grid-cols-2">
=======
      <div className="grid min-h-[calc(100vh-64px)] w-full grid-cols-1 md:grid-cols-2">
>>>>>>> learngen-1/feat/updated-session
        {/* Left — Branding */}
        <SignupBranding />

        {/* Right — Form */}
<<<<<<< HEAD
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
=======
        <div className="flex flex-col items-center justify-center px-6 py-12 md:px-16 w-full max-w-lg mx-auto">
          <div className="w-full max-w-sm">
            {/* Mobile logo */}
            <Link href={route('home', undefined, false)} className="mb-8 inline-flex items-center gap-2 no-underline md:hidden">
              <CubeLogoSmall size={22} />
              <span className="font-display text-lg font-bold tracking-tight text-brand-pale">
                Learn<span className="text-brand-accent">Gen</span>
              </span>
            </Link>

            <p className="mb-2 text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">Join now</p>

            <h1 className="font-display mb-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-pale">Create account</h1>

            <p className="mb-8 text-xs sm:text-sm text-brand-pale/50 font-medium">
              Already have an account?{' '}
              <Link href={route('login')} className="text-brand-accent hover:text-brand-light font-bold hover:underline">Sign in</Link>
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

            <form onSubmit={submit} className="flex flex-col gap-5">
<<<<<<< HEAD
              <InputField label="First Name" id="first_name" value={data.first_name} onChange={handleChange('first_name')}
                placeholder="Enter your first name"  error={localErrors.first_name || errors.first_name}
              />

              <InputField label="Last Name" id="last_name" value={data.last_name} onChange={handleChange('last_name')}
                placeholder="Enter your last name" error={localErrors.last_name || errors.last_name}
              />

              <InputField label="Email" id="email" type="email" value={data.email} onChange={handleChange('email')} placeholder="Enter your email"
                autoComplete="email" error={localErrors.email || errors.email}
              />

              <InputField label="Password" id="password" type="password" value={data.password} onChange={handleChange('password')}
                placeholder="Create a password" autoComplete="new-password" error={localErrors.password || errors.password}
              />

              <p className="-mt-3 text-xs text-text-faint">Use at least 8 characters, including uppercase, lowercase, a number, and a special character.</p>
              

              <InputField label="Confirm Password" id="password_confirmation" type="password" value={data.password_confirmation}
                onChange={handleChange('password_confirmation')} placeholder="Confirm your password" autoComplete="new-password" error={localErrors.password_confirmation || errors.password_confirmation}
              />

              <button type="submit" disabled={processing} className="mt-3 w-full rounded-xl bg-accent py-[15px] text-[15px] font-medium text-white transition-colors bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60" >
=======
              <InputField 
                label="First Name" 
                id="first_name" 
                value={data.first_name} 
                onChange={handleChange('first_name')}
                placeholder="Enter your first name"  
                error={localErrors.first_name || errors.first_name}
              />

              <InputField 
                label="Last Name" 
                id="last_name" 
                value={data.last_name} 
                onChange={handleChange('last_name')}
                placeholder="Enter your last name" 
                error={localErrors.last_name || errors.last_name}
              />

              <InputField 
                label="Email" 
                id="email" 
                type="email" 
                value={data.email} 
                onChange={handleChange('email')} 
                placeholder="Enter your email"
                autoComplete="email" 
                error={localErrors.email || errors.email}
              />

              <InputField 
                label="Password" 
                id="password" 
                type="password" 
                value={data.password} 
                onChange={handleChange('password')}
                placeholder="Create a password" 
                autoComplete="new-password" 
                error={localErrors.password || errors.password}
              />

              <p className="-mt-3 text-[10px] text-brand-pale/30 leading-relaxed font-medium">
                Use at least 8 characters, including uppercase, lowercase, a number, and a special character.
              </p>

              <InputField 
                label="Confirm Password" 
                id="password_confirmation" 
                type="password" 
                value={data.password_confirmation}
                onChange={handleChange('password_confirmation')} 
                placeholder="Confirm your password" 
                autoComplete="new-password" 
                error={localErrors.password_confirmation || errors.password_confirmation}
              />

              <button 
                type="submit" 
                disabled={processing} 
                className="mt-2 w-full rounded-2xl bg-brand-accent hover:bg-brand-light text-brand-deeper py-3.5 text-sm font-bold transition-all duration-300 shadow-[0_0_15px_rgba(155,111,212,0.3)] disabled:cursor-not-allowed disabled:opacity-60 hover:-translate-y-0.5" 
              >
>>>>>>> learngen-1/feat/updated-session
                {processing ? 'Creating account...' : 'Sign up'}
              </button>
            </form>

<<<<<<< HEAD
            <p className="mt-8 text-center text-xs text-text-faint">By signing up you agree to our{' '}
              <a href="#" className="text-accent">Terms</a> {' & '}
              <a href="#" className="text-accent">Privacy Policy</a>
=======
            <p className="mt-8 text-center text-xs text-brand-pale/35 font-medium leading-relaxed">
              By signing up you agree to our{' '}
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