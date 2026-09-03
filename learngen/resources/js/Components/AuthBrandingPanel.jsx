<<<<<<< HEAD
// resources/js/Components/Auth/AuthBrandingPanel.jsx
=======
>>>>>>> learngen-1/feat/updated-session
import { Link } from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';

export default function AuthBrandingPanel({
  headline,
  headlineAccent = '',
  subheadline,
}) {
  return (
<<<<<<< HEAD
    <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-purple-950/40 px-16 py-16 md:flex">
=======
    <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-brand-deeper/40 px-16 py-16 md:flex border-r border-brand-pale/5">
>>>>>>> learngen-1/feat/updated-session
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
<<<<<<< HEAD
            'linear-gradient(rgba(224,200,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(224,200,255,0.04) 1px, transparent 1px)',
=======
            'linear-gradient(rgba(224,200,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(224,200,255,0.03) 1px, transparent 1px)',
>>>>>>> learngen-1/feat/updated-session
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
        }}
      />

      {/* Glow orb */}
      <div
        className="absolute h-[600px] w-[600px] rounded-full pointer-events-none"
        style={{
<<<<<<< HEAD
          background: 'radial-gradient(circle, rgba(155,111,212,0.18) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-sm w-full text-center">
        {/* Logo */}
        <Link href={route('home', undefined, false)} className="mb-12 inline-flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={32} />
          <span className="font-display text-2xl font-bold tracking-tight text-text-primary">
            Learn<span className="text-accent">Gen</span>
=======
          background: 'radial-gradient(circle, rgba(155,111,212,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-sm w-full text-center animate-fade-up">
        {/* Logo */}
        <Link href={route('home', undefined, false)} className="mb-12 inline-flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={32} />
          <span className="font-display text-2xl font-bold tracking-tight text-brand-pale">
            Learn<span className="text-brand-accent">Gen</span>
>>>>>>> learngen-1/feat/updated-session
          </span>
        </Link>

        {/* Headline */}
<<<<<<< HEAD
        <h2 className="font-display mb-5 text-5xl leading-[1.08] tracking-[-2px] text-text-primary">
=======
        <h2 className="font-display mb-5 text-5xl font-bold leading-[1.08] tracking-tight text-brand-pale">
>>>>>>> learngen-1/feat/updated-session
          {headline}
          {headlineAccent && (
            <>
              {' '}
<<<<<<< HEAD
              <em className="not-italic text-accent">{headlineAccent}</em>.
=======
              <em className="not-italic text-brand-accent">{headlineAccent}</em>
>>>>>>> learngen-1/feat/updated-session
            </>
          )}
        </h2>

<<<<<<< HEAD
        <p className="mb-12 text-[15px] leading-relaxed text-text-muted">{subheadline}</p>
=======
        <p className="mb-12 text-sm leading-relaxed text-brand-pale/60">{subheadline}</p>
>>>>>>> learngen-1/feat/updated-session
      </div>
    </div>
  );
}

// ── Named variants for clean usage ──

export function LoginBranding() {
  return (
    <AuthBrandingPanel
      headline="Welcome"
      headlineAccent="back"
      subheadline="Pick up where you left off. Your study sessions are waiting."
    />
  );
}

export function SignupBranding() {
  return (
    <AuthBrandingPanel
<<<<<<< HEAD
      headline="Join LearnGen"
=======
      headline="Join"
>>>>>>> learngen-1/feat/updated-session
      headlineAccent="LearnGen"
      subheadline="Create your account and start building intentional, AI-powered study habits today."
    />
  );
}