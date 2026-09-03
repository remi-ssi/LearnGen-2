import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { BookOpen, Coffee, RotateCcw, ChevronRight } from 'lucide-react';
import { useState } from 'react';

// ─── Mock Data ────────────────────────────────────────────────────────────────
<<<<<<< HEAD
const SESSION_TITLE = 'Session Title';
=======
const SESSION_TITLE = 'IAS Midterm — Leitner Review';
>>>>>>> learngen-1/feat/updated-session

const phases = [
    {
        id: 1,
        label: 'Phase 1',
        type: 'studying',
        cards: [
            {
                box: 1,
<<<<<<< HEAD
                boxColor: 'bg-[#FECACA] text-red-700',
=======
                boxColor: 'bg-red-500/15 border border-red-500/20 text-red-400',
>>>>>>> learngen-1/feat/updated-session
                title: 'Mitosis',
                description: 'Cell division process',
                front: 'What is Mitosis?',
                back: 'A type of cell division resulting in two daughter cells.',
            },
            {
                box: 2,
<<<<<<< HEAD
                boxColor: 'bg-[#FED7AA] text-orange-700',
=======
                boxColor: 'bg-orange-500/15 border border-orange-500/20 text-orange-400',
>>>>>>> learngen-1/feat/updated-session
                title: 'Meiosis',
                description: 'Reproductive cell division',
                front: 'What is Meiosis?',
                back: 'Cell division that produces four gametes with half the chromosomes.',
            },
        ],
    },
    {
        id: 2,
        label: 'Phase 2',
        type: 'studying',
        cards: [
            {
                box: 3,
<<<<<<< HEAD
                boxColor: 'bg-[#FEF08A] text-yellow-700',
=======
                boxColor: 'bg-yellow-500/15 border border-yellow-500/20 text-yellow-400',
>>>>>>> learngen-1/feat/updated-session
                title: 'Photosynthesis',
                description: 'Light-to-energy conversion',
                front: 'What is Photosynthesis?',
                back: 'The process by which green plants convert sunlight into food.',
            },
            {
                box: 4,
<<<<<<< HEAD
                boxColor: 'bg-[#BBF7D0] text-green-700',
=======
                boxColor: 'bg-green-500/15 border border-green-500/20 text-green-400',
>>>>>>> learngen-1/feat/updated-session
                title: 'Respiration',
                description: 'Energy release process',
                front: 'What is Cellular Respiration?',
                back: 'The process of breaking down glucose to release ATP energy.',
            },
        ],
    },
];

const TIMELINE = [
    { label: 'Studying', icon: BookOpen, type: 'study' },
    { label: 'Break', icon: Coffee, type: 'break' },
    { label: 'Studying', icon: BookOpen, type: 'study' },
    { label: 'Review', icon: RotateCcw, type: 'review' },
];

const SUMMARY = {
    title: 'IAS Midterm — Leitner Review',
    content:
        'This session covers key concepts distributed across four Leitner boxes. Cards advance or regress based on your recall accuracy. Complete all phases to maximize retention.',
<<<<<<< HEAD
    result: 'View Result',
=======
    result: 'View Report Details',
>>>>>>> learngen-1/feat/updated-session
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function TimelineStep({ step, index, total }) {
    const Icon = step.icon;
    const isBreak = step.type === 'break';
<<<<<<< HEAD
    const isLast = index === total - 1;
=======
>>>>>>> learngen-1/feat/updated-session

    return (
        <div className="flex flex-col items-center min-w-[80px] flex-1">
            {/* Icon bubble */}
            <div
<<<<<<< HEAD
                className={`w-10 h-10 rounded-full flex items-center justify-center mb-1.5 border-2 transition-all
                    ${isBreak
                        ? 'bg-[#E0C8FF]/40 border-brand-pale text-brand-accent/60'
                        : 'bg-[#E0C8FF]/70 border-brand-accent/40 text-brand-accent'
=======
                className={`w-10 h-10 rounded-full flex items-center justify-center mb-1.5 border transition-all duration-350
                    ${isBreak
                        ? 'bg-brand-surface/20 border-brand-pale/10 text-brand-pale/40'
                        : 'bg-brand-mid/50 border-brand-accent/35 text-brand-light shadow-[0_0_10px_rgba(155,111,212,0.15)] animate-pulse-glow'
>>>>>>> learngen-1/feat/updated-session
                    }`}
            >
                <Icon className="h-4 w-4" />
            </div>

            {/* Label */}
<<<<<<< HEAD
            <span className="text-[11px] font-medium text-brand-accent/70 mb-2">{step.label}</span>

            {/* Progress bar segment */}
            <div className="w-full h-1.5 rounded-full bg-[#E0C8FF] overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-700
                        ${isBreak ? 'bg-brand-accent/40 w-full' : 'bg-brand-mid w-full'}`}
=======
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-pale/40 mb-2">{step.label}</span>

            {/* Progress bar segment */}
            <div className="w-full h-1.5 rounded-full bg-brand-surface/40 overflow-hidden border border-brand-pale/5">
                <div
                    className={`h-full rounded-full transition-all duration-700
                        ${isBreak ? 'bg-brand-accent/20 w-full' : 'bg-gradient-to-r from-brand-mid to-brand-accent w-full'}`}
>>>>>>> learngen-1/feat/updated-session
                />
            </div>
        </div>
    );
}

function FlashCard({ card }) {
    const [flipped, setFlipped] = useState(false);

    return (
<<<<<<< HEAD
        <div
            className="bg-white rounded-2xl border-2 border-brand-pale/40 px-5 py-4 shadow-sm
                hover:shadow-md hover:border-brand-accent hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer"
            onClick={() => setFlipped((f) => !f)}
        >
            <div className="flex items-center gap-4">
                {/* Box badge */}
                <div
                    className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold
                        ${card.boxColor} group-hover:scale-105 transition-transform duration-200`}
                >
                    Box {card.box}
                </div>

                {/* Card content */}
                <div className="flex-1 min-w-0">
                    {!flipped ? (
                        <div className="flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-1">
                            <div>
                                <p className="text-sm font-semibold text-brand-mid">{card.title}</p>
                                <p className="text-xs text-brand-accent/60 mt-0.5">{card.description}</p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-brand-accent/50 sm:ml-auto">
                                <span className="text-brand-accent/30">/</span>
                                <span className="font-medium text-brand-accent/70">Leitner Front</span>
                                <span className="text-brand-accent/30">/</span>
                                <span className="font-medium text-brand-accent/70">Leitner Back</span>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-brand-accent/50 uppercase tracking-widest">Answer</p>
                            <p className="text-sm font-medium text-brand-mid">{card.back}</p>
                        </div>
                    )}
                </div>

                {/* Flip hint */}
                <ChevronRight
                    className={`h-4 w-4 text-brand-accent/30 flex-shrink-0 transition-transform duration-300
                        ${flipped ? 'rotate-180' : ''}`}
                />
=======
        <div 
            className="w-full h-24 cursor-pointer select-none group relative"
            style={{ perspective: '1000px' }}
            onClick={() => setFlipped(!flipped)}
        >
            <div 
                className="w-full h-full relative transition-transform duration-500"
                style={{ 
                    transformStyle: 'preserve-3d',
                    transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                }}
            >
                {/* Front Side */}
                <div 
                    className="absolute inset-0 px-5 py-4 flex items-center justify-between border border-brand-pale/10 shadow-sm rounded-2xl bg-brand-surface/10 hover:border-brand-accent/30 hover:bg-brand-surface/20 transition-all duration-300"
                    style={{ 
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden'
                    }}
                >
                    <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold uppercase tracking-wider ${card.boxColor}`}>
                            Box {card.box}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-brand-pale font-display">{card.title}</p>
                            <p className="text-xs text-brand-pale/45 mt-0.5 font-medium">{card.description}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-brand-accent/50">
                        <span>Front</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                    </div>
                </div>

                {/* Back Side */}
                <div 
                    className="absolute inset-0 px-5 py-4 border border-brand-accent/30 bg-brand-surface/30 shadow-md rounded-2xl flex items-center justify-between"
                    style={{ 
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)'
                    }}
                >
                    <div className="flex-1 min-w-0 pr-4">
                        <p className="text-[9px] font-bold uppercase tracking-[2px] text-brand-accent font-display">Answer</p>
                        <p className="text-xs sm:text-sm font-semibold text-brand-pale leading-relaxed mt-0.5 truncate">{card.back}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-brand-accent/50">
                        <span>Back</span>
                        <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                    </div>
                </div>

>>>>>>> learngen-1/feat/updated-session
            </div>
        </div>
    );
}

function PhaseBlock({ phase }) {
    return (
<<<<<<< HEAD
        <div className="space-y-3 fade-up delay-200">
            <h2 className="text-base font-bold text-brand-accent">{phase.label}</h2>
            <div className="flex flex-col gap-3">
=======
        <div className="space-y-4 fade-up delay-200">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-accent font-display">{phase.label}</h2>
            <div className="flex flex-col gap-4">
>>>>>>> learngen-1/feat/updated-session
                {phase.cards.map((card, i) => (
                    <FlashCard key={i} card={card} />
                ))}
            </div>
        </div>
    );
}

function SummaryPanel() {
    return (
<<<<<<< HEAD
        <div className="bg-white rounded-2xl border-2 border-brand-pale/40 shadow-sm p-6 flex flex-col gap-4 h-full">
            <h3 className="font-semibold text-brand-mid text-base">Summary</h3>

            <div className="flex-1 space-y-2">
                <p className="text-sm font-semibold text-brand-mid">[title]</p>
                <p className="text-xs text-brand-accent/50 leading-relaxed">{SUMMARY.content}</p>
            </div>

            <button className="text-sm font-semibold text-brand-accent hover:text-brand-mid transition-colors text-left">
=======
        <div className="glass-card border border-brand-pale/10 shadow-lg p-6 flex flex-col gap-4 h-full">
            <h3 className="font-bold text-brand-pale text-sm uppercase tracking-wider font-display">Summary</h3>

            <div className="flex-1 space-y-2">
                <p className="text-sm font-bold text-brand-light font-display">{SUMMARY.title}</p>
                <p className="text-xs text-brand-pale/60 leading-relaxed font-medium">{SUMMARY.content}</p>
            </div>

            <button className="text-xs font-bold uppercase tracking-wider text-brand-accent hover:text-brand-light transition-colors text-left py-2 rounded-lg hover:bg-brand-surface/25 px-2 -mx-2">
>>>>>>> learngen-1/feat/updated-session
                {SUMMARY.result}
            </button>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LeitnerSession() {
    return (
        <AuthenticatedLayout>
<<<<<<< HEAD
            <Head title="Leitner Session" />

            <div className="min-h-screen bg-[#f8f4ff] font-sans">

                {/* Sticky header */}
                <div className="sticky top-0 z-10 bg-[#f8f4ff]/80 backdrop-blur-md border-b border-brand-pale/40 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto">
                        <div className="fade-up mb-4">
                            <h1 className="font-sans text-2xl font-semibold text-brand-mid">
=======
            <Head title="Session History" />

            <div className="min-h-screen bg-brand-deep font-sans relative">
                <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                {/* Sticky header */}
                <div className="sticky top-0 z-10 bg-brand-deep/70 backdrop-blur-md border-b border-brand-pale/10 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto">
                        <div className="fade-up mb-4">
                            <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">Session History</p>
                            <h1 className="font-display text-3xl font-bold text-brand-pale mt-1">
>>>>>>> learngen-1/feat/updated-session
                                {SESSION_TITLE}
                            </h1>
                        </div>

                        {/* Timeline */}
<<<<<<< HEAD
                        <div className="flex items-start gap-2 overflow-x-auto pb-1">
=======
                        <div className="flex items-start gap-4 overflow-x-auto pb-1">
>>>>>>> learngen-1/feat/updated-session
                            {TIMELINE.map((step, i) => (
                                <TimelineStep
                                    key={i}
                                    step={step}
                                    index={i}
                                    total={TIMELINE.length}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Body */}
<<<<<<< HEAD
                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8">
=======
                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 relative z-10">
>>>>>>> learngen-1/feat/updated-session
                    <div className="flex flex-col lg:flex-row gap-6">

                        {/* Left — phases */}
                        <div className="flex-1 space-y-8 min-w-0">
                            {phases.map((phase) => (
                                <PhaseBlock key={phase.id} phase={phase} />
                            ))}
                        </div>

                        {/* Right — summary panel */}
                        <div className="w-full lg:w-72 xl:w-80 flex-shrink-0">
                            <div className="lg:sticky lg:top-[152px]">
                                <SummaryPanel />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}