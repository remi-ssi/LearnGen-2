<<<<<<< HEAD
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
=======
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import CubeLogo, { CubeLogoSmall } from '@/Components/ApplicationLogo';
import ThemeToggle from '@/Components/ThemeToggle';

function PipelineStep({ number, title, description, icon }) {
  return (
    <div className="reveal opacity-0 flex flex-col items-start p-6 rounded-2xl bg-brand-deeper/40 border border-brand-pale/5 hover:border-brand-accent/20 transition-all duration-300">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-brand-pale/10 bg-brand-surface/20 text-brand-accent">
        {icon}
      </div>
      <p className="mb-2 text-[10px] uppercase tracking-[2px] font-semibold text-brand-accent">
        {number}
      </p>
      <h3 className="font-display mb-2.5 text-base sm:text-lg font-medium text-brand-pale">
        {title}
      </h3>
      <p className="text-xs sm:text-sm leading-relaxed text-brand-pale/60">
>>>>>>> learngen-1/feat/updated-session
        {description}
      </p>
    </div>
  );
}

function TechniqueCard({ number, badge, title, description, detail, bordered = false }) {
  return (
<<<<<<< HEAD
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
=======
    <div className={`relative px-6 py-10 sm:px-8 sm:py-12 transition-all duration-300 hover:bg-brand-surface/20 group ${bordered ? 'border-t md:border-t-0 md:border-l border-brand-pale/10' : ''}`}>
      <span className="pointer-events-none absolute right-6 top-4 sm:right-8 sm:top-6 select-none font-display text-6xl sm:text-8xl font-bold text-brand-pale/5 transition-all duration-300 group-hover:text-brand-accent/5">
        {number}
      </span>

      <div className="mb-5 inline-block rounded bg-brand-mid/40 px-3 py-1 text-xs font-medium text-brand-light border border-brand-pale/10">
        {badge}
      </div>

      <h3 className="font-display mb-3.5 text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-brand-pale group-hover:text-brand-light transition-colors duration-300">
        {title}
      </h3>

      <p className="mb-5 max-w-full sm:max-w-[340px] text-sm leading-relaxed text-brand-pale/65">
        {description}
      </p>

      <div className="mb-5 h-px w-8 bg-brand-accent transition-all duration-300 group-hover:w-16" />

      <p className="text-xs leading-relaxed text-brand-pale/40">{detail}</p>
>>>>>>> learngen-1/feat/updated-session
    </div>
  );
}

function SmallFeatureCard({ title, description, icon, bordered = false }) {
  return (
    <div
<<<<<<< HEAD
      className={`border-t md:border-t-0 md:border-l border-transparent px-5 py-6 sm:px-7 sm:py-7 md:px-9 md:py-8 transition-colors hover:bg-purple-950/15 ${bordered ? 'md:border-l-border-default' : ''}`}
      style={{ background: 'rgba(26,13,46,0.50)' }}
    >
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-800/15">
        {icon}
      </div>
      <h4 className="font-display mb-2 text-sm sm:text-base text-text-primary">{title}</h4>
      <p className="text-xs leading-relaxed text-text-muted">{description}</p>
=======
      className={`border-t md:border-t-0 md:border-l border-transparent px-5 py-6 sm:px-7 sm:py-7 md:px-9 md:py-8 transition-colors hover:bg-brand-surface/20 ${bordered ? 'md:border-l-brand-pale/10' : ''}`}
      style={{ background: 'var(--landing-card-bg)' }}
    >
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-surface/30 text-brand-accent">
        {icon}
      </div>
      <h4 className="font-display mb-2 text-sm sm:text-base text-brand-pale font-medium">{title}</h4>
      <p className="text-xs leading-relaxed text-brand-pale/60">{description}</p>
>>>>>>> learngen-1/feat/updated-session
    </div>
  );
}

export default function Welcome() {
<<<<<<< HEAD
=======
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Intersection Observer for scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-up');
            entry.target.classList.remove('opacity-0');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    const elements = document.querySelectorAll('.reveal');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

>>>>>>> learngen-1/feat/updated-session
  return (
    <>
      <Head title="LearnGen — AI-Powered Study Sessions" />

      {/* ── NAV ── */}
<<<<<<< HEAD
      <nav className="fixed inset-x-0 top-0 z-50 flex h-[64px] md:h-[68px] items-center justify-between border-b border-border-default bg-dark/88 px-6 sm:px-8 md:px-12 lg:px-[var(--page-x)] backdrop-blur-xl">
        <a href={route('home', undefined, false)} className="flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={24} />
          <span className="font-display text-lg md:text-xl font-bold tracking-tight text-text-primary">
            Learn<span className="text-accent">Gen</span>
          </span>
        </a>

=======
      <nav className="fixed inset-x-0 top-0 z-50 flex h-[64px] md:h-[68px] items-center justify-between border-b border-brand-pale/10 bg-brand-deep/80 px-6 sm:px-8 md:px-12 backdrop-blur-xl">
        <a href={route('home', undefined, false)} className="flex items-center gap-2.5 no-underline">
          <CubeLogoSmall size={24} />
          <span className="font-display text-lg md:text-xl font-bold tracking-tight text-brand-pale">
            Learn<span className="text-brand-accent">Gen</span>
          </span>
        </a>

        {/* Desktop links */}
>>>>>>> learngen-1/feat/updated-session
        <ul className="hidden md:flex gap-9 list-none">
          {['Techniques', 'About'].map((label) => (
            <li key={label}>
              <a
<<<<<<< HEAD
                href={`#${label.toLowerCase().replace(' ', '-')}`}
                className="text-xs tracking-wide text-text-muted hover:text-text-primary"
=======
                href={`#${label.toLowerCase()}`}
                className="text-xs tracking-wide text-brand-pale/70 hover:text-brand-pale transition-colors font-medium"
>>>>>>> learngen-1/feat/updated-session
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

<<<<<<< HEAD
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
=======
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          <a href={route('login', undefined, false)} className="text-xs text-brand-pale/70 hover:text-brand-pale transition-colors font-medium">
            Log in
          </a>
          <a href={route('register', undefined, false)} className="rounded-xl bg-brand-accent hover:bg-brand-light text-brand-deeper font-semibold text-xs px-4 py-2 transition-all shadow-[0_0_15px_rgba(155,111,212,0.3)]">
            Get started
          </a>
        </div>

        {/* Mobile buttons */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-pale/10 text-brand-pale hover:bg-brand-surface/20 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-40 bg-brand-deep/95 backdrop-blur-xl md:hidden transition-all duration-300 flex flex-col justify-center items-center gap-8 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <ul className="flex flex-col gap-6 items-center list-none text-center">
          {['Techniques', 'About'].map((label) => (
            <li key={label}>
              <a
                href={`#${label.toLowerCase()}`}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xl tracking-wide text-brand-pale/80 hover:text-brand-pale transition-colors font-semibold"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="h-px w-24 bg-brand-pale/10" />

        <div className="flex flex-col gap-4 w-60 items-center">
          <a
            href={route('login', undefined, false)}
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm text-brand-pale/80 hover:text-brand-pale font-medium py-2"
          >
            Log in
          </a>
          <a
            href={route('register', undefined, false)}
            onClick={() => setMobileMenuOpen(false)}
            className="w-full text-center rounded-xl bg-brand-accent text-brand-deeper font-bold text-sm py-3 transition-all shadow-[0_0_15px_rgba(155,111,212,0.3)]"
          >
            Get started
          </a>
        </div>
      </div>

      {/* ── HERO ── */}
      <section className="relative grid min-h-screen grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 px-6 sm:px-8 md:px-12 pt-20 md:items-center overflow-hidden">
        <div className="hero-grid-bg absolute inset-0" />
        <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] rounded-full bg-brand-accent/5 blur-[120px] pointer-events-none" />

        {/* Left */}
        <div className="relative z-10 py-12 md:py-0 md:pl-12 lg:pl-20 reveal opacity-0">
          <div className="inline-block rounded-full bg-brand-mid/30 border border-brand-accent/25 px-4 py-1.5 text-xs font-semibold tracking-wider text-brand-light uppercase mb-6">
            Create Your Study Sessions
          </div>

          <h1 className="font-display mb-6 max-w-xl text-4xl sm:text-5xl md:text-6xl font-bold leading-tight tracking-tight text-brand-pale">
            Study with<br />
            <em className="not-italic text-brand-accent">intention,</em><br />
            not guesswork
          </h1>

          <p className="mb-10 max-w-md text-sm sm:text-base leading-relaxed text-brand-pale/70">
            LearnGen builds a structured study session matched to your time and chosen technique.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a href={route('login', undefined, false)} className="rounded-xl bg-brand-accent hover:bg-brand-light text-brand-deeper font-bold text-sm px-6 py-3.5 transition-all shadow-[0_0_20px_rgba(155,111,212,0.4)] hover:-translate-y-0.5 duration-200">
>>>>>>> learngen-1/feat/updated-session
              Generate my session
            </a>  
          </div>
        </div>

        {/* Right */}
<<<<<<< HEAD
        <div className="flex items-center justify-center py-10 md:py-0">
          <div className="w-[220px] sm:w-[280px] md:w-[320px] lg:w-[360px]">
=======
        <div className="flex items-center justify-center py-10 md:py-0 relative z-10 reveal opacity-0 delay-200">
          <div className="w-[220px] sm:w-[280px] md:w-[320px] lg:w-[360px] animate-float">
>>>>>>> learngen-1/feat/updated-session
            <CubeLogo showRings showTagline />
          </div>
        </div>
      </section>

      {/* Divider */}
<<<<<<< HEAD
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
              description="Your lecture content is divided into focused work intervals with breaks in between"
            />
            <TechniqueCard
              bordered
              number="02"
              badge="Concept-based"
              title="Leitner System"
              description="AI extracts the core concepts..."
=======
      <div className="section-divider my-8"><span>Study Techniques</span></div>

      {/* ── TECHNIQUES ── */}
      <section id="techniques" className="reveal opacity-0 py-16 md:py-24 px-6 sm:px-8 md:px-12">
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent mb-3">Techniques</p>
          <h2 className="font-display mb-10 md:mb-14 max-w-md text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-brand-pale">
            Two methods,<br />one pipeline
          </h2>

          <div className="glass-card overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <TechniqueCard
                number="01"
                badge="Time-based"
                title="Pomodoro Technique"
                description="Your lecture content is divided into focused work intervals with breaks in between"
                detail="Features customizable intervals, progress tracking, and structured breaks designed to combat fatigue."
              />
              <TechniqueCard
                bordered
                number="02"
                badge="Concept-based"
                title="Leitner System"
                description="AI extracts the core concepts from your materials to create customized flashcards automatically."
                detail="Sorts cards into review cycles based on your performance, maximizing retention and focusing study time on challenging topics."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── ABOUT / HOW IT WORKS ── */}
      <section id="about" className="reveal opacity-0 py-16 md:py-24 px-6 sm:px-8 md:px-12 bg-brand-deeper/20 border-y border-brand-pale/5">
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent mb-3">How it works</p>
          <h2 className="font-display mb-14 max-w-md text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-brand-pale">
            From lecture to<br />study session in seconds
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-12">
            <PipelineStep
              number="Step 01"
              title="Upload lecture notes"
              description="Drop in your lecture slides, PDFs, notes, or transcript files. LearnGen accepts multiple file types to get started."
              icon={
                <svg className="h-5 w-5 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              }
            />
            <PipelineStep
              number="Step 02"
              title="AI extracts key concepts"
              description="Our AI processes your document, highlighting key definitions, formulas, and structured intervals based on your selected strategy."
              icon={
                <svg className="h-5 w-5 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              }
            />
            <PipelineStep
              number="Step 03"
              title="Intelligent study session"
              description="Select Pomodoro for time management, or the Leitner system to review flashcards dynamically sorted by your recall ability."
              icon={
                <svg className="h-5 w-5 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              }
>>>>>>> learngen-1/feat/updated-session
            />
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
<<<<<<< HEAD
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
        
        <span className="text-xs text-text-faint">
=======
      <section className="reveal opacity-0 mx-6 sm:mx-8 md:mx-12 lg:mx-32 my-24 rounded-[var(--radius-lg)] border border-brand-pale/10 bg-brand-surface/10 p-8 sm:p-12 md:p-16 relative overflow-hidden">
        <div
          className="absolute -right-20 -top-20 h-80 w-80 rounded-full animate-float pointer-events-none"
          style={{ background: 'var(--landing-glow-1)' }}
        />
        <div className="absolute -left-20 -bottom-20 h-80 w-80 rounded-full animate-float pointer-events-none"
          style={{ background: 'var(--landing-glow-2)', animationDelay: '2s' }}
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_auto] md:items-center relative z-10">
          <div>
            <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent mb-4">Ready to start</p>
            <h2 className="font-display mb-3 text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-brand-pale">
              Upload your first<br />lecture today
            </h2>
            <p className="max-w-xl text-sm sm:text-[15px] leading-relaxed text-brand-pale/60">
              Drop in any lecture file, select a technique, and instantly step into an automated, beautifully-paced study plan customized for you.
            </p>
          </div>
          <a href={route('login', undefined, false)} className="rounded-xl bg-brand-accent hover:bg-brand-light text-brand-deeper font-bold text-sm text-center px-8 py-4 transition-all shadow-[0_0_20px_rgba(155,111,212,0.4)] hover:-translate-y-0.5 duration-200 w-full md:w-auto">
            Generate my session
          </a>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-brand-pale/10 px-6 sm:px-8 md:px-12 py-10 flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left relative z-10 bg-brand-deep">
        <span className="font-display text-base font-bold text-brand-pale">
          Learn<span className="text-brand-accent">Gen</span>
        </span>

        <div className="flex gap-6 text-xs text-brand-pale/50">
          <a href="#techniques" className="hover:text-brand-pale transition-colors">Techniques</a>
          <a href="#about" className="hover:text-brand-pale transition-colors">About</a>
        </div>

        <span className="text-xs text-brand-pale/30">
>>>>>>> learngen-1/feat/updated-session
          © 2026 · LearnGen
        </span>
      </footer>
    </>
  );
}