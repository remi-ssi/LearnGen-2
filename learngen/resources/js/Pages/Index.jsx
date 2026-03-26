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
      <h3 className="font-display mb-2.5 text-[17px] leading-tight text-text-primary">
        {title}
      </h3>
      <p className="text-[13px] leading-relaxed text-text-muted">
        {description}
      </p>
    </div>
  );
}

function TechniqueCard({ number, badge, title, description, detail, bordered = false }) {
  return (
    <div className={`relative px-8 py-10 ${bordered ? 'border-l border-border-default' : ''}`}>
      <span className="pointer-events-none absolute right-8 top-6 select-none font-display text-8xl font-bold text-purple-200/5">
        {number}
      </span>

      <div className="mb-5 inline-block rounded bg-purple-900/30 px-3 py-1 text-xs font-medium text-purple-300">
        {badge}
      </div>

      <h3 className="font-display mb-3.5 text-3xl leading-tight tracking-[-0.8px] text-text-primary">
        {title}
      </h3>

      <p className="mb-5 max-w-[340px] text-sm leading-relaxed text-text-muted">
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
      className={`
        border-l border-transparent px-9 py-8 transition-colors
        hover:bg-purple-950/15
        ${bordered ? 'border-l-border-default' : ''}
      `}
      style={{ background: 'rgba(26,13,46,0.50)' }}
    >
      <div className="mb-4.5 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-800/15">
        {icon}
      </div>
      <h4 className="font-display mb-2 text-base text-text-primary">{title}</h4>
      <p className="text-xs leading-relaxed text-text-muted">{description}</p>
    </div>
  );
}

export default function Welcome() {
  return (
    <>
      <Head title="LearnGen — AI-Powered Study Sessions" />

      {/* ── NAV ── */}
      <nav className="fixed inset-x-0 top-0 z-50 flex h-[68px] items-center justify-between border-b border-border-default bg-dark/88 px-[var(--page-x)] backdrop-blur-xl">
        <a href="/" className="flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={26} />
          <span className="font-display text-xl font-bold tracking-[-0.5px] text-text-primary">
            Learn<span className="text-accent">Gen</span>
          </span>
        </a>

        <ul className="flex gap-9 list-none">
          {[ 'Techniques', 'About'].map((label) => (
            <li key={label}>
              <a
                href={`#${label.toLowerCase().replace(' ', '-')}`}
                className="text-xs tracking-wide text-text-muted transition-colors hover:text-text-primary"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3.5">
          <a href="/login" className="text-xs text-text-muted hover:text-text-primary">
            Sign in
          </a>
          <a href="/register" className="btn-nav">
            Get started
          </a>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative grid min-h-screen grid-cols-1 gap-12 px-[var(--page-x)] pt-20 md:grid-cols-2 md:items-center">
        <div className="hero-grid-bg absolute inset-0" />

        {/* Left */}
        <div className="relative z-10 py-16 md:py-0">
          <div className="section-label fade-up mb-7">Create Your Study Sessions</div>

          <h1
            className="
              font-display fade-up delay-200 mb-6 max-w-xl text-6xl font-bold leading-[1.04]
              tracking-[-2.5px] text-text-primary md:text-7xl
            "
          >
            Study with<br />
            <em className="not-italic text-accent">intention,</em><br />
            not guesswork
          </h1>

          <p className="fade-up delay-300 mb-11 max-w-md text-base leading-relaxed text-text-muted">
            LearnGen build a structured study session matched to your time and chosen technique.
          </p>

          <div className="fade-up delay-400 flex flex-wrap items-center gap-4">
            <a href="/login" className="btn-primary">
              Generate my session
            </a>
            <a href="#how-it-works" className="btn-ghost group inline-flex items-center gap-2">
              See how it works
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Right — animated cube */}
        <div className="fade-up delay-300 flex items-center justify-center py-16 md:py-0">
          <CubeLogo size={360} showRings showTagline />
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider"><span>Study Techniques</span></div>

      {/* ── TECHNIQUES ── */}
      <section id="techniques" className="py-24 px-[var(--page-x)]">
        <p className="section-label">Techniques</p>
        <h2 className="font-display mb-12 max-w-md text-5xl leading-tight tracking-[-1.5px] text-text-primary md:text-6xl">
          Two methods,<br />one pipeline
        </h2>

        <div className="card overflow-hidden rounded-xl border border-border-default bg-dark/40">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <TechniqueCard
              number="01"
              badge="Time-based"
              title="Pomodoro Technique"
              description="Your lecture content is divided into focused 25-minute work intervals, calibrated to your available time — with structured short breaks built in."
              detail="Best for: large volumes of material, memorisation-heavy content, and learners who benefit from time discipline and regular mental resets."
            />
            <TechniqueCard
              bordered
              number="02"
              badge="Concept-based"
              title="Feynman Technique"
              description="AI extracts the core concepts from your material and prompts you to explain each one in plain language — exposing gaps in understanding before your exam does."
              detail="Best for: complex theoretical topics, exam preparation, and learners who want to genuinely understand rather than passively review."
            />
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <div className="mx-[var(--page-x)] mb-24 rounded-[var(--radius-lg)] border border-border-default bg-purple-950/10 p-16 md:p-20 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gradient-radial from-purple-400/12 to-transparent pointer-events-none" />
        
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="section-label mb-4">Ready to start</p>
            <h2 className="font-display mb-3.5 text-4xl leading-tight tracking-[-1.5px] text-text-primary md:text-5xl">
              Upload your first<br />lecture today
            </h2>
            <p className="max-w-xl text-[15px] leading-relaxed text-text-muted">
              Drop in any lecture file, tell us your schedule, and get a fully structured study session
              — built around how you actually learn.
            </p>
          </div>
          <a href="/login" className="btn-primary whitespace-nowrap px-10 py-4.5 text-[15px] md:px-12">
            Generate my session
          </a>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border-default px-[var(--page-x)] py-8 flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
        <span className="font-display text-base font-bold text-text-primary">
          Learn<span className="text-accent">Gen</span>
        </span>

        <div className="flex gap-6">
          {['About', 'Privacy', 'Contact'].map((item) => (
            <a
              key={item}
              href="#"
              className="text-xs text-text-faint transition-colors hover:text-text-primary"
            >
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