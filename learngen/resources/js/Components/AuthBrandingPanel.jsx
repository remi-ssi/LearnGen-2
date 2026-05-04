// resources/js/Components/Auth/AuthBrandingPanel.jsx
import { Link } from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';

export default function AuthBrandingPanel({
  headline,
  headlineAccent = '',
  subheadline,
}) {
  return (
    <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-purple-950/40 px-16 py-16 md:flex">
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(224,200,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(224,200,255,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
        }}
      />

      {/* Glow orb */}
      <div
        className="absolute h-[600px] w-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(155,111,212,0.18) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-sm w-full text-center">
        {/* Logo */}
        <Link href={route('home', undefined, false)} className="mb-12 inline-flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={32} />
          <span className="font-display text-2xl font-bold tracking-tight text-text-primary">
            Learn<span className="text-accent">Gen</span>
          </span>
        </Link>

        {/* Headline */}
        <h2 className="font-display mb-5 text-5xl leading-[1.08] tracking-[-2px] text-text-primary">
          {headline}
          {headlineAccent && (
            <>
              {' '}
              <em className="not-italic text-accent">{headlineAccent}</em>.
            </>
          )}
        </h2>

        <p className="mb-12 text-[15px] leading-relaxed text-text-muted">{subheadline}</p>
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
      headline="Join LearnGen"
      headlineAccent="LearnGen"
      subheadline="Create your account and start building intentional, AI-powered study habits today."
    />
  );
}