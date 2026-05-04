import { Head } from '@inertiajs/react';
import CubeLogo, { CubeLogoSmall } from '@/Components/ApplicationLogo';

function PipelineStep({ number, title, description, icon }) {
  return (
    <div className="flex flex-col items-start">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-border-default/80 bg-purple-950/20">
        {icon}
      </div>
      <p className="mb-2 text-[10px] uppercase tracking-[2px] text-accent">
        {number}
      </p>
      <h3 className="font-display mb-2.5 text-[15px] sm:text-[17px] leading-tight text-text-primary">
        {title}
      </h3>
      <p className="text-xs sm:text-[13px] leading-relaxed text-text-muted">
        {description}
      </p>
    </div>
  );
}

function TechniqueCard({ number, badge, title, description, detail, bordered = false }) {
  return (
    <div className={`relative px-6 py-8 sm:px-8 sm:py-10 ${bordered ? 'border-t md:border-t-0 md:border-l border-border-default' : ''}`}>
      <span className="pointer-events-none absolute right-6 top-4 sm:right-8 sm:top-6 select-none font-display text-6xl sm:text-8xl font-bold text-purple-200/5">
        {number}
      </span>

      <div className="mb-5 inline-block rounded bg-purple-900/30 px-3 py-1 text-xs font-medium text-purple-300">
        {badge}
      </div>

      <h3 className="font-display mb-3.5 text-2xl sm:text-3xl leading-tight tracking-tight text-text-primary">
        {title}
      </h3>

      <p className="mb-5 max-w-full sm:max-w-[340px] text-sm leading-relaxed text-text-muted">
        {description}
      </p>

      <div className="mb-5 h-px w-8 bg-accent opacity-50" />

      <p className="text-xs leading-relaxed text-purple-200/35">{detail}</p>
    </div>
  );
}

function SmallFeatureCard({ title, description, icon, bordered = false }) {
  return (
    <div
      className={`border-t md:border-t-0 md:border-l border-transparent px-5 py-6 sm:px-7 sm:py-7 md:px-9 md:py-8 transition-colors hover:bg-purple-950/15 ${bordered ? 'md:border-l-border-default' : ''}`}
      style={{ background: 'rgba(26,13,46,0.50)' }}
    >
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-800/15">
        {icon}
      </div>
      <h4 className="font-display mb-2 text-sm sm:text-base text-text-primary">{title}</h4>
      <p className="text-xs leading-relaxed text-text-muted">{description}</p>
    </div>
  );
}

export default function Welcome() {
  return (
    <>
      <Head title="LearnGen — AI-Powered Study Sessions" />

      {/* ── NAV ── */}
      <nav className="fixed inset-x-0 top-0 z-50 flex h-[64px] md:h-[68px] items-center justify-between border-b border-border-default bg-dark/88 px-6 sm:px-8 md:px-12 lg:px-[var(--page-x)] backdrop-blur-xl">
        <a href={route('home', undefined, false)} className="flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={24} />
          <span className="font-display text-lg md:text-xl font-bold tracking-tight text-text-primary">
            Learn<span className="text-accent">Gen</span>
          </span>
        </a>

        <ul className="hidden md:flex gap-9 list-none">
          {['Techniques', 'About'].map((label) => (
            <li key={label}>
              <a
                href={`#${label.toLowerCase().replace(' ', '-')}`}
                className="text-xs tracking-wide text-text-muted hover:text-text-primary"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-3.5">
          <a href={route('login', undefined, false)} className="text-xs text-text-muted hover:text-text-primary">
            Log in
          </a>
          <a href={route('register', undefined, false)} className="btn-nav">
            Get started
          </a>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative grid min-h-screen grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 px-6 sm:px-8 md:px-12 lg:px-[var(--page-x)] pt-20 md:items-center">
        <div className="hero-grid-bg absolute inset-0" />

        {/* Left */}
        <div className="relative z-10 py-12 md:py-0 md:pl-12 lg:pl-20">
          <div className="section-label mb-6">Create Your Study Sessions</div>

          <h1 className="font-display mb-6 max-w-xl text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-text-primary">
            Study with<br />
            <em className="not-italic text-accent">intention,</em><br />
            not guesswork
          </h1>

          <p className="mb-10 max-w-md text-sm sm:text-base leading-relaxed text-text-muted">
            LearnGen build a structured study session matched to your time and chosen technique.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a href={route('login', undefined, false)} className="btn-primary">
              Generate my session
            </a>
            <a href="#how-it-works" className="btn-ghost inline-flex items-center gap-2">
              See how it works
            </a>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center justify-center py-10 md:py-0">
          <div className="w-[220px] sm:w-[280px] md:w-[320px] lg:w-[360px]">
            <CubeLogo showRings showTagline />
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider"><span>Study Techniques</span></div>

      {/* ── TECHNIQUES ── */}
      <section id="techniques" className="py-16 md:py-24 px-6 sm:px-8 md:px-12 lg:px-[var(--page-x)]">
        <p className="section-label">Techniques</p>
        <h2 className="font-display mb-10 md:mb-12 max-w-md text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight tracking-tight text-text-primary">
          Two methods,<br />one pipeline
        </h2>

        <div className="card overflow-hidden rounded-xl border border-border-default bg-dark/40">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0">
            <TechniqueCard
              number="01"
              badge="Time-based"
              title="Pomodoro Technique"
              description="Your lecture content is divided into focused 25-minute work intervals..."
            />
            <TechniqueCard
              bordered
              number="02"
              badge="Concept-based"
              title="Feynman Technique"
              description="AI extracts the core concepts..."
            />
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <div className="mx-6 sm:mx-8 md:mx-12 lg:mx-[var(--page-x)] mb-20 md:mb-24 rounded-[var(--radius-lg)] border border-border-default bg-purple-950/10 p-8 sm:p-12 md:p-16 lg:p-20 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gradient-radial from-purple-400/12 to-transparent" />
        
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="section-label mb-4">Ready to start</p>
            <h2 className="font-display mb-3 text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight text-text-primary">
              Upload your first<br />lecture today
            </h2>
            <p className="max-w-xl text-sm sm:text-[15px] leading-relaxed text-text-muted">
              Drop in any lecture file, tell us your schedule...
            </p>
          </div>
          <a href={route('login', undefined, false)} className="btn-primary w-full md:w-auto text-center px-8 py-4">
            Generate my session
          </a>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border-default px-6 sm:px-8 md:px-12 lg:px-[var(--page-x)] py-8 flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
        <span className="font-display text-base font-bold text-text-primary">
          Learn<span className="text-accent">Gen</span>
        </span>

        <div className="flex gap-6">
          {['About', 'Privacy', 'Contact'].map((item) => (
            <a key={item} href="#" className="text-xs text-text-faint hover:text-text-primary">
              {item}
            </a>
          ))}
        </div>

        <span className="text-xs text-text-faint">
          © 2026 · LearnGen
        </span>
      </footer>
    </>
  );
}