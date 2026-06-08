import { useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { usePage } from '@inertiajs/react';
import { Head } from '@inertiajs/react';

const GENERATED_POMODORO_SESSION_KEY = 'learngen.generatedPomodoroSession';

const DEFAULT_SESSION_PLAN = {
    title: 'Pomodoro Session',
    technique: 'pomodoro',
    difficulty: 'Hard',
    overview: 'Stay focused. Take breaks. Learn effectively.',
    focusAreas: [],
    totalDuration: 95,
    phases: [
        {
            id: 1,
            type: 'task',
            title: 'Map the source material',
            shortDesc: 'Read the extracted text and identify the major ideas',
            goal: 'Break the material into the first study chunk.',
            duration: 25,
            contentBlocks: [
                {
                    heading: 'What to cover',
                    summary: 'Start with the most important concepts and the definitions that unlock the rest of the material.',
                    bullets: [
                        'Identify the topic, scope, and key terms.',
                        'Capture the main ideas that repeat across the text.',
                        'Mark anything that should be revisited later.',
                    ],
                },
                {
                    heading: 'Study cue',
                    summary: 'Use this block to turn the raw text into the first set of notes.',
                    bullets: [
                        'Write one sentence that summarizes the whole source.',
                        'List the first three facts you would need to explain to someone else.',
                    ],
                },
            ],
        },
        {
            id: 2,
            type: 'break',
            title: 'Break',
            shortDesc: 'Reset before the next study block',
            goal: 'Stand up, breathe, and return with fresh focus.',
            duration: 5,
            contentBlocks: [],
        },
        {
            id: 3,
            type: 'task',
            title: 'Expand the explanation',
            shortDesc: 'Move into supporting details and examples',
            goal: 'Cover the middle part of the source in a second pass.',
            duration: 25,
            contentBlocks: [
                {
                    heading: 'What to cover',
                    summary: 'Focus on supporting details, examples, and any relationships between ideas.',
                    bullets: [
                        'Group related statements together.',
                        'Turn examples into short study prompts.',
                        'Note any comparisons, trade-offs, or dependencies.',
                    ],
                },
                {
                    heading: 'Study cue',
                    summary: 'Use this block to test whether the explanation still matches the source.',
                    bullets: [
                        'Ask what changes if one detail is removed.',
                        'Write a compact explanation from memory.',
                    ],
                },
            ],
        },
        {
            id: 4,
            type: 'break',
            title: 'Break',
            shortDesc: 'Recover before the final task',
            goal: 'Take a short pause before the last study block.',
            duration: 5,
            contentBlocks: [],
        },
        {
            id: 5,
            type: 'task',
            title: 'Lock in the summary',
            shortDesc: 'Finish with recall questions and final review',
            goal: 'Cover the remaining material and consolidate the full session.',
            duration: 25,
            contentBlocks: [
                {
                    heading: 'What to cover',
                    summary: 'Use the final block to make sure the whole source is represented in a structured way.',
                    bullets: [
                        'Add any missing topics that were not covered earlier.',
                        'Write quick recall questions for each major section.',
                        'Finish with a one-page summary of the full source.',
                    ],
                },
                {
                    heading: 'Study cue',
                    summary: 'Use the ending notes as a fast review sheet.',
                    bullets: [
                        'Explain the material in order from start to finish.',
                        'Review the strongest and weakest areas once more.',
                    ],
                },
            ],
        },
    ],
};

function normalizeBullets(bullets) {
    if (!Array.isArray(bullets)) {
        return [];
    }

    return bullets
        .map((bullet) => String(bullet ?? '').trim())
        .filter(Boolean);
}

function normalizeContentBlocks(blocks, fallbackText = '') {
    const normalizedBlocks = Array.isArray(blocks)
        ? blocks.map((block, index) => ({
            heading: String(block?.heading ?? `Section ${index + 1}`),
            summary: String(block?.summary ?? ''),
            bullets: normalizeBullets(block?.bullets),
        }))
        : [];

    if (normalizedBlocks.length > 0) {
        return normalizedBlocks;
    }

    const trimmedFallback = String(fallbackText ?? '').trim();
    if (trimmedFallback === '') {
        return [];
    }

    const lines = trimmedFallback
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 6);

    return [
        {
            heading: 'Extracted material',
            summary: lines[0] ?? trimmedFallback.slice(0, 180),
            bullets: lines.length > 1 ? lines.slice(1) : [trimmedFallback.slice(0, 220)],
        },
    ];
}

function normalizePhase(phase, index) {
    const type = String(phase?.type ?? 'task').toLowerCase() === 'break' ? 'break' : 'task';
    const duration = Math.max(1, Number(phase?.duration) || (type === 'break' ? 5 : 25));
    const extractedText = String(phase?.extractedText ?? phase?.sourceText ?? phase?.text ?? '');

    return {
        id: Number(phase?.id) || index + 1,
        type,
        title: String(phase?.title ?? (type === 'break' ? 'Break' : `Task ${index + 1}`)),
        shortDesc: String(phase?.shortDesc ?? phase?.summary ?? ''),
        goal: String(phase?.goal ?? ''),
        duration,
        contentBlocks: normalizeContentBlocks(phase?.contentBlocks ?? phase?.structuredText ?? phase?.outline, extractedText),
    };
}

function normalizeSessionPlan(plan) {
    const sourcePhases = Array.isArray(plan?.phases)
        ? plan.phases
        : Array.isArray(plan?.sessions)
            ? plan.sessions
            : DEFAULT_SESSION_PLAN.phases;

    const phases = sourcePhases.length > 0
        ? sourcePhases.map((phase, index) => normalizePhase(phase, index))
        : DEFAULT_SESSION_PLAN.phases;

    const totalDuration = Number(plan?.totalDuration)
        || phases.reduce((sum, phase) => sum + phase.duration, 0);

    return {
        title: String(plan?.title ?? DEFAULT_SESSION_PLAN.title),
        technique: String(plan?.technique ?? 'pomodoro'),
        difficulty: String(plan?.difficulty ?? DEFAULT_SESSION_PLAN.difficulty),
        overview: String(plan?.overview ?? DEFAULT_SESSION_PLAN.overview),
        focusAreas: Array.isArray(plan?.focusAreas) ? plan.focusAreas.map(String) : [],
        totalDuration,
        phases,
        sessions: phases,
    };
}

function loadSessionPlan(serverPlan = null) {
    if (serverPlan && Object.keys(serverPlan).length > 0) {
        return normalizeSessionPlan(serverPlan);
    }

    if (typeof window === 'undefined') {
        return DEFAULT_SESSION_PLAN;
    }

    const storedPlan = window.sessionStorage.getItem(GENERATED_POMODORO_SESSION_KEY);
    if (!storedPlan) {
        return DEFAULT_SESSION_PLAN;
    }

    try {
        const parsed = JSON.parse(storedPlan);
        return normalizeSessionPlan(parsed);
    } catch {
        return DEFAULT_SESSION_PLAN;
    }
}

function formatTimer(secondsLeft) {
    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const seconds = String(secondsLeft % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
}

function PhaseContent({ phase }) {
    if (!phase || phase.type !== 'task') {
        return null;
    }

    return (
        <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-purple-100 bg-purple-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-500">Goal</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">{phase.goal}</p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
                {phase.contentBlocks.map((block, index) => (
                    <div key={`${phase.id}-block-${index}`} className="rounded-2xl border border-purple-100 bg-white p-4 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-500">{block.heading}</p>
                        {block.summary && (
                            <p className="mt-2 text-sm leading-relaxed text-gray-600">{block.summary}</p>
                        )}
                        {block.bullets.length > 0 && (
                            <ul className="mt-3 space-y-2 text-sm text-gray-600">
                                {block.bullets.map((bullet, bulletIndex) => (
                                    <li key={`${phase.id}-bullet-${index}-${bulletIndex}`} className="flex gap-2">
                                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                                        <span>{bullet}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function PomodoroSession({ sessionPlan: initialSessionPlan = null }) {
    export default function PomodoroSession({ sessionPlan: initialSessionPlan = null, sessionRecord: initialSessionRecord = null }) {
    const [sessionPlan] = useState(() => loadSessionPlan(initialSessionPlan));
    const phases = sessionPlan.phases;
    const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(() => Math.max(1, phases[0]?.duration ?? 25) * 60);
    const [isRunning, setIsRunning] = useState(false);
    const intervalRef = useRef(null);
    const [isCompleting, setIsCompleting] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const { url } = usePage();

    const currentPhase = phases[currentPhaseIndex] ?? phases[0];
    const nextPhase = phases[currentPhaseIndex + 1] ?? null;
    const currentTimerLabel = currentPhase?.type === 'break'
        ? `Break ${Math.floor(currentPhaseIndex / 2) + 1}`
        : `Task ${Math.floor(currentPhaseIndex / 2) + 1}`;

    // Extract session ID from URL or session record
    const sessionId = initialSessionRecord?.id || (url.match(/\/sessions\/pomodoro\/(\d+)/) || [])[1];

    // Calculate progress based on current phase
    const totalSeconds = phases.reduce((sum, phase) => sum + (phase.duration * 60), 0);
    const elapsedSeconds = phases.slice(0, currentPhaseIndex).reduce((sum, phase) => sum + (phase.duration * 60), 0) + (Math.max(1, currentPhase?.duration ?? 25) * 60 - secondsLeft);
    const progressPct = totalSeconds > 0 ? Math.round((elapsedSeconds / totalSeconds) * 100) : 0;
    const isSessionComplete = currentPhaseIndex >= phases.length && secondsLeft <= 0;

    useEffect(() => {
        setSecondsLeft(Math.max(1, currentPhase?.duration ?? 25) * 60);
    }, [currentPhaseIndex, currentPhase]);

    useEffect(() => {
        if (!isRunning) {
            clearInterval(intervalRef.current);
            return undefined;
        }

        intervalRef.current = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    const nextIndex = currentPhaseIndex + 1;

                    if (nextIndex < phases.length) {
                        setCurrentPhaseIndex(nextIndex);
                        return Math.max(1, phases[nextIndex]?.duration ?? 25) * 60;
                    }

                    clearInterval(intervalRef.current);
                    setIsRunning(false);
                                        // Auto-complete session when all phases are done
                                        handleCompleteSession();
                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalRef.current);
    }, [isRunning, currentPhaseIndex, phases]);

    const handleStartPause = () => {
        setIsRunning((value) => !value);
    };

    const handleReset = () => {
        setIsRunning(false);
        setSecondsLeft(Math.max(1, currentPhase?.duration ?? 25) * 60);
    };

    const handleSelectPhase = (index) => {
        setCurrentPhaseIndex(index);
        setIsRunning(false);
        setSecondsLeft(Math.max(1, phases[index]?.duration ?? 25) * 60);
    };

    const getStatusForIndex = (index) => {
        if (index < currentPhaseIndex) {
            return 'done';
        }

        if (index === currentPhaseIndex) {
            return 'current';
        }

        return 'upcoming';

        const handleCompleteSession = async () => {
            if (!sessionId || isCompleting) {
                return;
            }

            setIsCompleting(true);
            try {
                const response = await fetch(route('session.complete', { session: sessionId }), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.content,
                    },
                });

                if (!response.ok) {
                    throw new Error('Failed to complete session');
                }

                setIsCompleted(true);
            } catch (error) {
                console.error('Error completing session:', error);
                alert('Failed to complete session');
                setIsCompleting(false);
            }
        };

        if (isCompleted) {
            return (
                <AuthenticatedLayout>
                    <Head title="Session Completed" />

                    <div className="min-h-screen bg-gradient-to-br from-[#f3eeff] via-[#fbf8ff] to-[#f7f2ff] px-8 py-10 flex items-center justify-center">
                        <div className="mx-auto max-w-2xl">
                            <div className="rounded-3xl border border-green-100 bg-white p-12 text-center shadow-lg">
                                <div className="mb-6 flex justify-center">
                                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-50 border-4 border-green-400">
                                        <svg className="h-12 w-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>

                                <h1 className="text-4xl font-bold text-gray-900 mb-2">Pomodoro Session Completed!</h1>
                                <p className="text-lg text-gray-600 mb-4">Excellent work! You've completed all phases of your Pomodoro session.</p>

                                <div className="mb-8 space-y-3 rounded-2xl border border-purple-100 bg-purple-50 p-6">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Total Duration</span>
                                        <span className="font-bold text-purple-700">{sessionPlan.totalDuration} minutes</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Phases Completed</span>
                                        <span className="font-bold text-purple-700">{phases.length}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Progress</span>
                                        <span className="font-bold text-purple-700">100%</span>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <Link
                                        href={route('sessions')}
                                        className="flex-1 rounded-full border border-purple-200 bg-white px-6 py-3 text-lg font-semibold text-purple-700 transition hover:bg-purple-50"
                                    >
                                        Back to Sessions
                                    </Link>
                                    <Link
                                        href={route('sessions.pomodoro.show', { session: sessionId })}
                                        className="flex-1 rounded-full bg-purple-600 px-6 py-3 text-lg font-semibold text-white transition hover:bg-purple-700"
                                    >
                                        Review Session
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </AuthenticatedLayout>
            );
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title={sessionPlan.title} />

            <div className="min-h-screen bg-gradient-to-br from-[#f3eeff] via-[#fbf8ff] to-[#f7f2ff] px-6 py-10 md:px-8">
                <div className="mx-auto max-w-screen-xl">
                    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <p className="flex items-center gap-2 text-sm text-gray-400">
                                <span>•</span> Study Technique
                            </p>
                            <h1 className="mt-1 text-4xl font-bold text-gray-900">
                                {sessionPlan.title}
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm text-gray-500">
                                {sessionPlan.overview}

                                                        <div className="mt-4 flex justify-between items-center max-w-2xl">
                                                            <div>
                                                                {sessionPlan.focusAreas.length > 0 && (
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {sessionPlan.focusAreas.map((area) => (
                                                                            <span key={area} className="rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-medium text-purple-600 shadow-sm">
                                                                                {area}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="w-48">
                                                                <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                                                                    <span>Overall Progress</span>
                                                                    <span className="text-purple-600">{progressPct}%</span>
                                                                </div>
                                                                <div className="h-2 w-full overflow-hidden rounded-full bg-purple-100">
                                                                    <div
                                                                        className="h-full rounded-full bg-purple-600 transition-all duration-500"
                                                                        style={{ width: `${progressPct}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                            </p>
                            {sessionPlan.focusAreas.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {sessionPlan.focusAreas.map((area) => (
                                        <span key={area} className="rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-medium text-purple-600 shadow-sm">
                                            {area}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-3 self-start rounded-2xl border border-purple-100 bg-white px-4 py-3 shadow-sm">
                            <div className="rounded-xl bg-purple-50 px-3 py-2 text-center">
                                <p className="text-[11px] uppercase tracking-[0.24em] text-purple-500">Difficulty</p>
                                <p className="text-sm font-semibold text-purple-700">{sessionPlan.difficulty}</p>
                            </div>
                            <div className="rounded-xl bg-gray-50 px-3 py-2 text-center">
                                <p className="text-[11px] uppercase tracking-[0.24em] text-gray-500">Planned</p>
                                <p className="text-sm font-semibold text-gray-700">{sessionPlan.totalDuration}m</p>
                            </div>
                        </div>
                    </div>

                    <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-purple-100 bg-[#ede0ff] px-8 py-10 shadow-sm">
                            <div className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-[3px] border-purple-600 bg-white/60 shadow-inner">
                                <span className="text-sm uppercase tracking-[0.22em] text-gray-400">{currentTimerLabel}</span>
                                <span className="mt-1 text-5xl font-bold tabular-nums text-gray-900">
                                    {formatTimer(secondsLeft)}
                                </span>
                                <span className="mt-2 text-xs font-medium text-purple-500">
                                    {currentPhase?.type === 'break' ? 'Pause and recover' : 'Focus on the current task'}
                                </span>
                            </div>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={handleStartPause}
                                    className="rounded-xl bg-[#3b1f6e] px-10 py-3 text-sm font-semibold text-white transition hover:bg-purple-900"
                                >
                                    {isRunning ? 'Pause' : 'Start'}
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="rounded-xl border border-purple-200 bg-white px-5 py-3 text-sm font-semibold text-purple-700 transition hover:bg-purple-50"
                                >
                                    Reset
                                </button>
                            </div>
                            {nextPhase && (
                                <p className="mt-4 text-center text-xs text-gray-500">
                                    Next: <span className="font-semibold text-purple-700">{nextPhase.type === 'break' ? 'Break' : nextPhase.title}</span>
                                </p>
                            )}
                        </div>

                        <div className="rounded-3xl border border-purple-100 bg-white p-7 shadow-sm">
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <span className="font-bold text-gray-900">Current Phase</span>
                                <span className="rounded-xl border border-purple-300 px-4 py-1.5 text-sm text-purple-600">
                                    {currentPhaseIndex + 1} of {phases.length}
                                </span>
                            </div>
                            <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Type</p>
                            <p className="mt-1 font-bold text-purple-700">
                                {currentPhase?.type === 'break' ? 'Break' : 'Task'}
                            </p>
                            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-gray-400">Title</p>
                            <p className="mt-1 text-lg font-semibold text-gray-900">{currentPhase?.title}</p>
                            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-gray-400">Purpose</p>
                            <p className="mt-1 text-sm leading-relaxed text-gray-600">{currentPhase?.goal}</p>
                            {currentPhase?.type === 'task' && currentPhase?.contentBlocks?.length > 0 && (
                                <PhaseContent phase={currentPhase} />
                            )}
                            {currentPhase?.type === 'break' && (
                                <div className="mt-5 rounded-2xl border border-dashed border-purple-200 bg-purple-50/60 p-4 text-sm text-purple-700">
                                    Use this break to stand up, drink water, and let the previous task settle before the next phase starts.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-purple-100 bg-white p-7 shadow-sm">
                        <h2 className="mb-2 text-lg font-bold text-gray-900">Structured Session Plan</h2>
                        <p className="mb-5 text-sm text-gray-500">
                            Tasks and breaks are arranged in the order the timer will run them.
                        </p>
                        <div className="space-y-4">
                            {phases.map((phase, index) => {
                                const status = getStatusForIndex(index);
                                const isTask = phase.type === 'task';

                                return (
                                    <button
                                        key={phase.id}
                                        onClick={() => handleSelectPhase(index)}
                                        className={`w-full rounded-2xl border p-4 text-left transition ${
                                            status === 'current'
                                                ? 'border-purple-300 bg-[#f6f0ff] shadow-sm'
                                                : 'border-purple-100 bg-white hover:border-purple-200 hover:bg-purple-50/60'
                                        }`}
                                    >
                                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                            <div className="flex items-start gap-4">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-purple-300 text-sm font-semibold text-purple-600">
                                                    {phase.id}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className={`text-sm font-bold ${status === 'current' ? 'text-gray-900' : 'text-purple-700'}`}>
                                                            {phase.title}
                                                        </p>
                                                        <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${isTask ? 'bg-purple-50 text-purple-600' : 'bg-amber-50 text-amber-700'}`}>
                                                            {phase.type}
                                                        </span>
                                                    </div>
                                                    {phase.shortDesc && (
                                                        <p className="mt-1 text-xs text-gray-500">{phase.shortDesc}</p>
                                                    )}
                                                    {phase.goal && (
                                                        <p className="mt-2 text-sm text-gray-600">{phase.goal}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 self-start">
                                                <span className="text-sm text-gray-400">{phase.duration} mins</span>
                                                {status === 'current' && (
                                                    <span className="rounded-xl bg-[#3b1f6e] px-4 py-2 text-xs font-semibold text-white">
                                                        Current
                                                    </span>
                                                )}
                                                {status === 'upcoming' && (
                                                    <span className="rounded-xl border border-purple-200 px-4 py-2 text-xs font-semibold text-purple-500">
                                                        Upcoming
                                                    </span>
                                                )}
                                                {status === 'done' && (
                                                    <span className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-400">
                                                        Done
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {isTask && phase.contentBlocks?.length > 0 && (
                                            <div className="mt-4 grid gap-3 md:grid-cols-2">
                                                {phase.contentBlocks.map((block, blockIndex) => (
                                                    <div key={`${phase.id}-plan-block-${blockIndex}`} className="rounded-2xl border border-purple-100 bg-white p-4">
                                                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-500">{block.heading}</p>
                                                        {block.summary && (
                                                            <p className="mt-2 text-sm text-gray-600">{block.summary}</p>
                                                        )}
                                                        {block.bullets.length > 0 && (
                                                            <ul className="mt-3 space-y-2 text-sm text-gray-600">
                                                                {block.bullets.map((bullet, bulletIndex) => (
                                                                    <li key={`${phase.id}-plan-bullet-${blockIndex}-${bulletIndex}`} className="flex gap-2">
                                                                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                                                                        <span>{bullet}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
