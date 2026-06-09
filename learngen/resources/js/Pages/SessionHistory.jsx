import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { BookOpen, Coffee, RotateCcw, ChevronRight } from 'lucide-react';
import { useState } from 'react';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const SESSION_TITLE = 'Session Title';

const phases = [
    {
        id: 1,
        label: 'Phase 1',
        type: 'studying',
        cards: [
            {
                box: 1,
                boxColor: 'bg-[#FECACA] text-red-700',
                title: 'Mitosis',
                description: 'Cell division process',
                front: 'What is Mitosis?',
                back: 'A type of cell division resulting in two daughter cells.',
            },
            {
                box: 2,
                boxColor: 'bg-[#FED7AA] text-orange-700',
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
                boxColor: 'bg-[#FEF08A] text-yellow-700',
                title: 'Photosynthesis',
                description: 'Light-to-energy conversion',
                front: 'What is Photosynthesis?',
                back: 'The process by which green plants convert sunlight into food.',
            },
            {
                box: 4,
                boxColor: 'bg-[#BBF7D0] text-green-700',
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
    result: 'View Result',
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function TimelineStep({ step, index, total }) {
    const Icon = step.icon;
    const isBreak = step.type === 'break';
    const isLast = index === total - 1;

    return (
        <div className="flex flex-col items-center min-w-[80px] flex-1">
            {/* Icon bubble */}
            <div
                className={`w-10 h-10 rounded-full flex items-center justify-center mb-1.5 border-2 transition-all
                    ${isBreak
                        ? 'bg-[#E0C8FF]/40 border-brand-pale text-brand-accent/60'
                        : 'bg-[#E0C8FF]/70 border-brand-accent/40 text-brand-accent'
                    }`}
            >
                <Icon className="h-4 w-4" />
            </div>

            {/* Label */}
            <span className="text-[11px] font-medium text-brand-accent/70 mb-2">{step.label}</span>

            {/* Progress bar segment */}
            <div className="w-full h-1.5 rounded-full bg-[#E0C8FF] overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-700
                        ${isBreak ? 'bg-brand-accent/40 w-full' : 'bg-brand-mid w-full'}`}
                />
            </div>
        </div>
    );
}

function FlashCard({ card }) {
    const [flipped, setFlipped] = useState(false);

    return (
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
            </div>
        </div>
    );
}

function PhaseBlock({ phase }) {
    return (
        <div className="space-y-3 fade-up delay-200">
            <h2 className="text-base font-bold text-brand-accent">{phase.label}</h2>
            <div className="flex flex-col gap-3">
                {phase.cards.map((card, i) => (
                    <FlashCard key={i} card={card} />
                ))}
            </div>
        </div>
    );
}

function SummaryPanel() {
    return (
        <div className="bg-white rounded-2xl border-2 border-brand-pale/40 shadow-sm p-6 flex flex-col gap-4 h-full">
            <h3 className="font-semibold text-brand-mid text-base">Summary</h3>

            <div className="flex-1 space-y-2">
                <p className="text-sm font-semibold text-brand-mid">[title]</p>
                <p className="text-xs text-brand-accent/50 leading-relaxed">{SUMMARY.content}</p>
            </div>

            <button className="text-sm font-semibold text-brand-accent hover:text-brand-mid transition-colors text-left">
                {SUMMARY.result}
            </button>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LeitnerSession() {
    return (
        <AuthenticatedLayout>
            <Head title="Leitner Session" />

            <div className="min-h-screen bg-[#f8f4ff] font-sans">

                {/* Sticky header */}
                <div className="sticky top-0 z-10 bg-[#f8f4ff]/80 backdrop-blur-md border-b border-brand-pale/40 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto">
                        <div className="fade-up mb-4">
                            <h1 className="font-sans text-2xl font-semibold text-brand-mid">
                                {SESSION_TITLE}
                            </h1>
                        </div>

                        {/* Timeline */}
                        <div className="flex items-start gap-2 overflow-x-auto pb-1">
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
                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8">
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