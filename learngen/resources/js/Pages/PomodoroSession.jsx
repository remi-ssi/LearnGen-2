<<<<<<< HEAD
import { useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { usePage } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
=======
import { useEffect, useRef, useState, useCallback } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { usePage, router } from '@inertiajs/react';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
>>>>>>> learngen-1/feat/updated-session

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

<<<<<<< HEAD
=======
// Global normalize function
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD
=======
        currentPhaseIndex: plan?.currentPhaseIndex !== undefined ? Number(plan.currentPhaseIndex) : 0,
        secondsLeft: plan?.secondsLeft !== undefined && plan?.secondsLeft !== null ? Number(plan.secondsLeft) : null,
>>>>>>> learngen-1/feat/updated-session
    };
}

function loadSessionPlan(serverPlan = null) {
    if (serverPlan && Object.keys(serverPlan).length > 0) {
<<<<<<< HEAD
=======
        if (typeof window !== 'undefined') {
            window.sessionStorage.removeItem(GENERATED_POMODORO_SESSION_KEY);
        }
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD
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
=======
            <div className="rounded-2xl border border-brand-pale/10 bg-brand-surface/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-brand-accent">Goal</p>
                <p className="mt-2 text-sm leading-relaxed text-brand-pale/80">{phase.goal}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {phase.contentBlocks.map((block, index) => (
                    <div key={`${phase.id}-block-${index}`} className="rounded-2xl border border-brand-pale/10 bg-brand-deeper/50 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-brand-accent">{block.heading}</p>
                        {block.summary && (
                            <p className="mt-2 text-sm leading-relaxed text-brand-pale/70">{block.summary}</p>
                        )}
                        {block.bullets.length > 0 && (
                            <ul className="mt-3 space-y-2 text-sm text-brand-pale/60 list-none">
                                {block.bullets.map((bullet, bulletIndex) => (
                                    <li key={`${phase.id}-bullet-${index}-${bulletIndex}`} className="flex gap-2.5 items-start">
                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
>>>>>>> learngen-1/feat/updated-session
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

export default function PomodoroSession({ sessionPlan: initialSessionPlan = null, sessionRecord: initialSessionRecord = null }) {
    const [sessionPlan] = useState(() => loadSessionPlan(initialSessionPlan));
    const phases = sessionPlan.phases;
<<<<<<< HEAD
    const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(() => Math.max(1, phases[0]?.duration ?? 25) * 60);
=======
    const initialPhaseIndex = sessionPlan.currentPhaseIndex ?? 0;
    const [currentPhaseIndex, setCurrentPhaseIndex] = useState(initialPhaseIndex);
    const phaseIndexRef = useRef(currentPhaseIndex);
    const initialSecondsLeft = sessionPlan.secondsLeft !== null ? sessionPlan.secondsLeft : (Math.max(1, phases[initialPhaseIndex]?.duration ?? 25) * 60);
    const [secondsLeft, setSecondsLeft] = useState(initialSecondsLeft);
>>>>>>> learngen-1/feat/updated-session
    const [isRunning, setIsRunning] = useState(false);
    const intervalRef = useRef(null);
    const [isCompleting, setIsCompleting] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
<<<<<<< HEAD
    const { url } = usePage();
=======
    const [isTerminating, setIsTerminating] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [showTerminateConfirm, setShowTerminateConfirm] = useState(false);
    const { url, props } = usePage();
    const from = props.from || 'sessions';
    const exitHref = from === 'library' ? route('library') : route('sessions');
    const isViewOnly = ['Completed', 'Terminated'].includes(initialSessionRecord?.status);
>>>>>>> learngen-1/feat/updated-session

    const currentPhase = phases[currentPhaseIndex] ?? phases[0];
    const nextPhase = phases[currentPhaseIndex + 1] ?? null;
    const currentTimerLabel = currentPhase?.type === 'break'
        ? `Break ${Math.floor(currentPhaseIndex / 2) + 1}`
        : `Task ${Math.floor(currentPhaseIndex / 2) + 1}`;

    const sessionId = initialSessionRecord?.id || (url.match(/\/sessions\/pomodoro\/(\d+)/) || [])[1];

    const totalSeconds = phases.reduce((sum, phase) => sum + (phase.duration * 60), 0);
    const elapsedSeconds = phases.slice(0, currentPhaseIndex).reduce((sum, phase) => sum + (phase.duration * 60), 0) + (Math.max(1, currentPhase?.duration ?? 25) * 60 - secondsLeft);
    const progressPct = totalSeconds > 0 ? Math.round((elapsedSeconds / totalSeconds) * 100) : 0;

<<<<<<< HEAD
    useEffect(() => {
        setSecondsLeft(Math.max(1, currentPhase?.duration ?? 25) * 60);
=======
    const isFirstRender = useRef(true);
    useEffect(() => {
        phaseIndexRef.current = currentPhaseIndex;
        if (isFirstRender.current) {
            isFirstRender.current = false;
        } else {
            setSecondsLeft(Math.max(1, currentPhase?.duration ?? 25) * 60);
        }
>>>>>>> learngen-1/feat/updated-session
    }, [currentPhaseIndex, currentPhase]);

    const handleCompleteSession = async () => {
        if (!sessionId || isCompleting) {
            return;
        }

        setIsCompleting(true);
        try {
<<<<<<< HEAD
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
=======
            await axios.post(route('session.complete', { session: sessionId }));
>>>>>>> learngen-1/feat/updated-session

            setIsCompleted(true);
        } catch (error) {
            console.error('Error completing session:', error);
            alert('Failed to complete session');
            setIsCompleting(false);
        }
    };

    useEffect(() => {
        if (!isRunning) {
            clearInterval(intervalRef.current);
            return undefined;
        }

        intervalRef.current = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
<<<<<<< HEAD
                    const nextIndex = currentPhaseIndex + 1;

                    if (nextIndex < phases.length) {
                        setCurrentPhaseIndex(nextIndex);
=======
                    const nextIndex = phaseIndexRef.current + 1;

                    if (nextIndex < phases.length) {
                        setTimeout(() => {
                            setCurrentPhaseIndex(nextIndex);
                        }, 0);
>>>>>>> learngen-1/feat/updated-session
                        return Math.max(1, phases[nextIndex]?.duration ?? 25) * 60;
                    }

                    clearInterval(intervalRef.current);
                    setIsRunning(false);
<<<<<<< HEAD
                    handleCompleteSession();
=======
                    setTimeout(() => handleCompleteSession(), 0);
>>>>>>> learngen-1/feat/updated-session
                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalRef.current);
<<<<<<< HEAD
    }, [isRunning, currentPhaseIndex, phases]);
=======
    }, [isRunning, phases]);

    // ── Refs that always hold latest values for use inside callbacks/events ────
    const currentPhaseIndexRef = useRef(currentPhaseIndex);
    const secondsLeftRef = useRef(secondsLeft);
    useEffect(() => { currentPhaseIndexRef.current = currentPhaseIndex; }, [currentPhaseIndex]);
    useEffect(() => { secondsLeftRef.current = secondsLeft; }, [secondsLeft]);

    // ── Core save helper (returns a promise) ────────────────────────────────
    const saveProgress = useCallback(() => {
        if (!sessionId || isViewOnly) return Promise.resolve();
        return axios.post(route('session.pomodoro.saveProgress', { session: sessionId }), {
            currentPhaseIndex: currentPhaseIndexRef.current,
            secondsLeft: secondsLeftRef.current,
        }).catch((e) => console.warn('Auto-save failed', e));
    }, [sessionId, isViewOnly]);

    // ── Beacon save (for beforeunload – fire-and-forget via fetch keepalive) ─
    const beaconSave = useCallback(() => {
        if (!sessionId || isViewOnly) return;
        const url = route('session.pomodoro.saveProgress', { session: sessionId });
        const body = JSON.stringify({
            currentPhaseIndex: currentPhaseIndexRef.current,
            secondsLeft: secondsLeftRef.current,
        });
        // fetch with keepalive works during page unload and supports headers for CSRF
        const getCookie = (name) => {
            const match = document.cookie.match(new RegExp('(^|;\\s*)' + name + '=([^;]*)'));
            return match ? decodeURIComponent(match[2]) : null;
        };
        const csrfToken = getCookie('XSRF-TOKEN') ?? '';
        try {
            fetch(url, {
                method: 'POST',
                keepalive: true,
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': csrfToken,
                },
                body,
            }).catch(() => {});
        } catch (_) {}
    }, [sessionId, isViewOnly]);

    // ── Auto-save every 30 seconds while the timer is running ───────────────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const id = setInterval(() => { saveProgress(); }, 30_000);
        return () => clearInterval(id);
    }, [sessionId, isViewOnly, saveProgress]);

    // ── Save when tab is hidden (user switches away) ─────────────────────────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const handler = () => { if (document.visibilityState === 'hidden') saveProgress(); };
        document.addEventListener('visibilitychange', handler);
        return () => document.removeEventListener('visibilitychange', handler);
    }, [sessionId, isViewOnly, saveProgress]);

    // ── Save before the browser unloads (back/forward/close/refresh) ─────────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const handler = () => beaconSave();
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [sessionId, isViewOnly, beaconSave]);

    // ── Save before Inertia navigates away (link clicks inside the SPA) ──────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const removeListener = router.on('before', () => { saveProgress(); });
        return removeListener;
    }, [sessionId, isViewOnly, saveProgress]);
>>>>>>> learngen-1/feat/updated-session

    const handleStartPause = () => {
        setIsRunning((value) => !value);
    };

    const handleReset = () => {
        setIsRunning(false);
        setSecondsLeft(Math.max(1, currentPhase?.duration ?? 25) * 60);
    };

<<<<<<< HEAD
=======
    const handleTerminate = async () => {
        if (!sessionId || isTerminating) return;
        setIsTerminating(true);
        try {
            await axios.post(route('session.terminate', { session: sessionId }));
            window.location.href = exitHref;
        } catch (e) {
            console.error('Failed to terminate session', e);
            setIsTerminating(false);
        }
    };

    const handleExit = async () => {
        if (!sessionId || isExiting) return;
        setIsExiting(true);
        setIsRunning(false);
        try {
            await saveProgress();
            window.location.href = exitHref;
        } catch (e) {
            console.error('Failed to save progress', e);
            setIsExiting(false);
        }
    };

>>>>>>> learngen-1/feat/updated-session
    const handleSelectPhase = (index) => {
        setCurrentPhaseIndex(index);
        setIsRunning(false);
        setSecondsLeft(Math.max(1, phases[index]?.duration ?? 25) * 60);
    };

    const getStatusForIndex = (index) => {
        if (index < currentPhaseIndex) return 'done';
        if (index === currentPhaseIndex) return 'current';
        return 'upcoming';
    };

    if (isCompleted) {
        return (
            <AuthenticatedLayout>
                <Head title="Session Completed" />

<<<<<<< HEAD
                <div className="min-h-screen bg-gradient-to-br from-[#f3eeff] via-[#fbf8ff] to-[#f7f2ff] px-8 py-10 flex items-center justify-center">
                    <div className="mx-auto max-w-2xl">
                        <div className="rounded-3xl border border-green-100 bg-white p-12 text-center shadow-lg">
                            <div className="mb-6 flex justify-center">
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-50 border-4 border-green-400">
                                    <svg className="h-12 w-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
=======
                <div className="min-h-screen bg-brand-deep px-8 py-10 flex items-center justify-center relative">
                    <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                    <div className="mx-auto max-w-2xl relative z-10 w-full animate-scale-in">
                        <div className="glass-card p-12 text-center shadow-2xl border border-brand-pale/10">
                            <div className="mb-8 flex justify-center">
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-500/10 border-[3.5px] border-green-400 shadow-[0_0_20px_rgba(74,222,128,0.2)]">
                                    <svg className="h-12 w-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path 
                                            strokeLinecap="round" 
                                            strokeLinejoin="round" 
                                            strokeWidth={3.5} 
                                            strokeDasharray="40"
                                            strokeDashoffset="40"
                                            className="animate-draw-check"
                                            d="M5 13l4 4L19 7" 
                                        />
>>>>>>> learngen-1/feat/updated-session
                                    </svg>
                                </div>
                            </div>

<<<<<<< HEAD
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
=======
                            <h1 className="text-4xl font-bold text-brand-pale mb-3 font-display">Pomodoro Session Completed!</h1>
                            <p className="text-base text-brand-pale/60 mb-8 font-medium">Excellent work! You've completed all phases of your Pomodoro session.</p>

                            <div className="mb-8 space-y-4 rounded-2xl border border-brand-pale/10 bg-brand-surface/10 p-6">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-pale/60 font-semibold uppercase tracking-wider">Total Duration</span>
                                    <span className="font-bold text-brand-light text-base">{sessionPlan.totalDuration} minutes</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-pale/60 font-semibold uppercase tracking-wider">Phases Completed</span>
                                    <span className="font-bold text-brand-light text-base">{phases.length}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-pale/60 font-semibold uppercase tracking-wider">Progress</span>
                                    <span className="font-bold text-brand-light text-base">100%</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <Link
                                    href={exitHref}
                                    className="flex-1 rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-6 py-3.5 text-sm font-bold text-brand-pale transition-all hover:bg-brand-surface/50 hover:border-brand-accent/30 text-center"
>>>>>>> learngen-1/feat/updated-session
                                >
                                    Back to Sessions
                                </Link>
                                <Link
                                    href={route('sessions.pomodoro.show', { session: sessionId })}
<<<<<<< HEAD
                                    className="flex-1 rounded-full bg-purple-600 px-6 py-3 text-lg font-semibold text-white transition hover:bg-purple-700"
=======
                                    className="flex-1 rounded-xl bg-brand-accent px-6 py-3.5 text-sm font-bold text-brand-deeper transition-all hover:bg-brand-light shadow-[0_0_15px_rgba(155,111,212,0.35)] text-center"
>>>>>>> learngen-1/feat/updated-session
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

<<<<<<< HEAD
=======
    const currentPercentage = secondsLeft / (Math.max(1, currentPhase?.duration ?? 25) * 60);

>>>>>>> learngen-1/feat/updated-session
    return (
        <AuthenticatedLayout>
            <Head title={sessionPlan.title} />

<<<<<<< HEAD
            <div className="min-h-screen bg-gradient-to-br from-[#f3eeff] via-[#fbf8ff] to-[#f7f2ff] px-6 py-10 md:px-8">
                <div className="mx-auto max-w-screen-xl">
                    {/* Header */}
                    <div className="mb-8 flex flex-col gap-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                            <div>
                                <p className="flex items-center gap-2 text-sm text-gray-400">
                                    <span>•</span> Study Technique
                                </p>
                                <h1 className="mt-1 text-4xl font-bold text-gray-900">
                                    {sessionPlan.title}
                                </h1>
                                <p className="mt-2 max-w-2xl text-sm text-gray-500">
=======
            <div className="min-h-screen bg-brand-deep px-6 py-10 md:px-8 relative">
                <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                <div className="mx-auto max-w-screen-xl relative z-10">
                    {/* Header */}
                    {isViewOnly && (
                        <div className="mb-6 rounded-2xl border border-amber-500/25 bg-amber-950/25 p-4 text-xs sm:text-sm text-amber-400 flex items-start gap-3 shadow-md backdrop-blur-md">
                            <svg className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <strong className="font-bold">View Only:</strong> This session has ended. You can view the session plan but cannot start the timer or make progress.
                            </div>
                        </div>
                    )}
                    <div className="mb-8 flex flex-col gap-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                            <div>
                                <p className="flex items-center gap-2 text-xs sm:text-sm text-brand-pale/40 font-bold uppercase tracking-widest">
                                    <span>•</span> Study Technique
                                </p>
                                <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-pale font-display">
                                    {sessionPlan.title}
                                </h1>
                                <p className="mt-2 max-w-2xl text-xs sm:text-sm text-brand-pale/60 leading-relaxed">
>>>>>>> learngen-1/feat/updated-session
                                    {sessionPlan.overview}
                                </p>
                                {sessionPlan.focusAreas.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {sessionPlan.focusAreas.map((area) => (
<<<<<<< HEAD
                                            <span key={area} className="rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-medium text-purple-600 shadow-sm">
=======
                                            <span key={area} className="rounded-full border border-brand-pale/10 bg-brand-surface/20 px-3 py-1 text-xs font-semibold text-brand-light shadow-sm">
>>>>>>> learngen-1/feat/updated-session
                                                {area}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
<<<<<<< HEAD
                            <div className="flex items-center gap-3 self-start rounded-2xl border border-purple-100 bg-white px-4 py-3 shadow-sm shrink-0">
                                <div className="rounded-xl bg-purple-50 px-3 py-2 text-center">
                                    <p className="text-[11px] uppercase tracking-[0.24em] text-purple-500">Difficulty</p>
                                    <p className="text-sm font-semibold text-purple-700">{sessionPlan.difficulty}</p>
                                </div>
                                <div className="rounded-xl bg-gray-50 px-3 py-2 text-center">
                                    <p className="text-[11px] uppercase tracking-[0.24em] text-gray-500">Planned</p>
                                    <p className="text-sm font-semibold text-gray-700">{sessionPlan.totalDuration}m</p>
=======
                            <div className="flex items-center gap-3 self-start rounded-2xl border border-brand-pale/10 bg-brand-surface/25 px-4 py-3 shadow-sm shrink-0">
                                <div className="rounded-xl bg-brand-mid/40 border border-brand-pale/10 px-3 py-2 text-center">
                                    <p className="text-[10px] uppercase tracking-[2px] font-bold text-brand-accent">Difficulty</p>
                                    <p className="text-sm font-bold text-brand-light mt-0.5">{sessionPlan.difficulty}</p>
                                </div>
                                <div className="rounded-xl bg-brand-deeper border border-brand-pale/10 px-3 py-2 text-center">
                                    <p className="text-[10px] uppercase tracking-[2px] font-bold text-brand-pale/40">Planned</p>
                                    <p className="text-sm font-bold text-brand-pale mt-0.5">{sessionPlan.totalDuration}m</p>
>>>>>>> learngen-1/feat/updated-session
                                </div>
                            </div>
                        </div>

<<<<<<< HEAD
                        {/* Progress bar — full width, below the difficulty/planned container */}
                        <div className="w-full">
                            <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                                <span>Overall Progress</span>
                                <span className="text-purple-600">{progressPct}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-purple-100">
                                <div
                                    className="h-full rounded-full bg-purple-600 transition-all duration-500"
=======
                        {/* Progress bar */}
                        <div className="w-full">
                            <div className="flex justify-between text-xs font-semibold text-brand-pale mb-1.5 uppercase tracking-wider">
                                <span>Overall Progress</span>
                                <span className="text-brand-accent font-bold">{progressPct}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-brand-surface/40 border border-brand-pale/5">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-brand-mid to-brand-accent transition-all duration-500 shadow-[0_0_10px_rgba(155,111,212,0.3)]"
>>>>>>> learngen-1/feat/updated-session
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                        </div>
                    </div>

<<<<<<< HEAD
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
=======
                    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* Timer ring block */}
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-brand-pale/10 bg-brand-surface/10 px-8 py-10 shadow-lg relative overflow-hidden">
                            <div className="relative flex h-52 w-52 items-center justify-center">
                                <svg className="absolute inset-0 h-full w-full -rotate-90">
                                    <circle
                                        cx="104"
                                        cy="104"
                                        r="94"
                                        className="stroke-brand-surface/30 fill-none"
                                        strokeWidth="8"
                                    />
                                    <circle
                                        cx="104"
                                        cy="104"
                                        r="94"
                                        className="stroke-brand-accent fill-none transition-all duration-1000 ease-linear"
                                        strokeWidth="8"
                                        strokeDasharray="590.6"
                                        strokeDashoffset={590.6 - (590.6 * currentPercentage)}
                                        strokeLinecap="round"
                                        style={{ filter: 'drop-shadow(0 0 6px rgba(155, 111, 212, 0.45))' }}
                                    />
                                </svg>

                                <div className="z-10 flex h-44 w-44 flex-col items-center justify-center rounded-full bg-brand-deeper/90 backdrop-blur-md shadow-inner text-center">
                                    <span className="text-[10px] font-bold uppercase tracking-[2px] text-brand-pale/55">{currentTimerLabel}</span>
                                    <span className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums text-brand-pale font-display">
                                        {formatTimer(secondsLeft)}
                                    </span>
                                    <span className="mt-1.5 px-3 text-[9px] font-bold uppercase tracking-wider text-brand-accent">
                                        {currentPhase?.type === 'break' ? 'Recover' : 'Focus'}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-8 flex gap-3 z-10 flex-wrap justify-center">
                                {isViewOnly ? (
                                    <span className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-6 py-3 text-sm font-bold text-amber-400">
                                        Session Ended
                                    </span>
                                ) : (
                                    <>
                                        <button
                                            onClick={handleStartPause}
                                            className={`rounded-xl px-10 py-3 text-sm font-bold text-brand-deeper transition-all duration-300 shadow-[0_0_15px_rgba(155,111,212,0.3)] hover:-translate-y-0.5
                                                ${isRunning ? 'bg-brand-pale hover:bg-brand-light' : 'bg-brand-accent hover:bg-brand-light'}`}
                                        >
                                            {isRunning ? 'Pause' : 'Start'}
                                        </button>
                                        <button
                                            onClick={handleReset}
                                            className="rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-5 py-3 text-sm font-bold text-brand-pale transition-all hover:bg-brand-surface/50 hover:border-brand-accent/30"
                                        >
                                            Reset
                                        </button>
                                    </>
                                )}
                                {showTerminateConfirm ? (
                                    <div className="flex gap-2 bg-red-500/10 border border-red-500/20 p-1 rounded-xl">
                                        <button 
                                            onClick={handleTerminate}
                                            disabled={isTerminating}
                                            className="px-4 py-2 text-xs font-bold text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors shadow-md shadow-red-500/20 disabled:opacity-50"
                                        >
                                            {isTerminating ? 'Ending...' : 'Confirm'}
                                        </button>
                                        <button 
                                            onClick={() => setShowTerminateConfirm(false)}
                                            disabled={isTerminating}
                                            className="px-4 py-2 text-xs font-bold text-brand-pale/70 hover:text-brand-pale hover:bg-brand-surface/30 rounded-lg transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-3 items-center border border-brand-pale/10 bg-brand-surface/30 rounded-xl px-2 py-1.5 shadow-inner">
                                        <button
                                            onClick={handleExit}
                                            disabled={isExiting}
                                            className="px-4 py-2 text-xs font-bold text-brand-pale bg-brand-surface/50 rounded-lg hover:bg-brand-surface/80 hover:text-white transition-colors"
                                        >
                                            {isExiting ? 'Exiting...' : 'Exit'}
                                        </button>
                                        <div className="w-px h-6 bg-brand-pale/10"></div>
                                        <button
                                            onClick={() => setShowTerminateConfirm(true)}
                                            disabled={isViewOnly}
                                            className="px-4 py-2 text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50 disabled:pointer-events-none"
                                        >
                                            End
                                        </button>
                                    </div>
                                )}
                            </div>
                            {nextPhase && (
                                <p className="mt-4 text-center text-xs text-brand-pale/50 z-10 font-medium">
                                    Next: <span className="font-semibold text-brand-accent">{nextPhase.type === 'break' ? 'Break' : nextPhase.title}</span>
>>>>>>> learngen-1/feat/updated-session
                                </p>
                            )}
                        </div>

<<<<<<< HEAD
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
=======
                        {/* Current phase details */}
                        <div className="glass-card p-8 shadow-lg border border-brand-pale/10">
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <span className="font-bold text-brand-pale font-display uppercase tracking-wide text-sm">Current Phase</span>
                                <span className="rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-4 py-1.5 text-xs font-bold text-brand-light">
                                    {currentPhaseIndex + 1} of {phases.length}
                                </span>
                            </div>
                            <p className="text-[10px] font-bold uppercase tracking-[2px] text-brand-pale/40">Type</p>
                            <p className="mt-1 font-bold text-brand-accent capitalize">
                                {currentPhase?.type}
                            </p>
                            <p className="mt-4 text-[10px] font-bold uppercase tracking-[2px] text-brand-pale/40">Title</p>
                            <p className="mt-1 text-lg font-bold text-brand-pale font-display">{currentPhase?.title}</p>
                            {currentPhase?.shortDesc && (
                                <>
                                    <p className="mt-4 text-[10px] font-bold uppercase tracking-[2px] text-brand-pale/40">Description</p>
                                    <p className="mt-1 text-sm leading-relaxed text-brand-pale/70">{currentPhase?.shortDesc}</p>
                                </>
                            )}
                            <p className="mt-4 text-[10px] font-bold uppercase tracking-[2px] text-brand-pale/40">Purpose</p>
                            <p className="mt-1 text-sm leading-relaxed text-brand-pale/70">{currentPhase?.goal}</p>
>>>>>>> learngen-1/feat/updated-session
                            {currentPhase?.type === 'task' && currentPhase?.contentBlocks?.length > 0 && (
                                <PhaseContent phase={currentPhase} />
                            )}
                            {currentPhase?.type === 'break' && (
<<<<<<< HEAD
                                <div className="mt-5 rounded-2xl border border-dashed border-purple-200 bg-purple-50/60 p-4 text-sm text-purple-700">
                                    Use this break to stand up, drink water, and let the previous task settle before the next phase starts.
=======
                                <div className="mt-5 rounded-2xl border border-dashed border-brand-accent/25 bg-brand-accent/5 p-4 text-sm text-brand-accent font-medium leading-relaxed">
                                    Use this break to stand up, stretch, drink water, and let the previous concepts settle before the next phase starts.
>>>>>>> learngen-1/feat/updated-session
                                </div>
                            )}
                        </div>
                    </div>

<<<<<<< HEAD
                    <div className="rounded-3xl border border-purple-100 bg-white p-7 shadow-sm">
                        <h2 className="mb-2 text-lg font-bold text-gray-900">Structured Session Plan</h2>
                        <p className="mb-5 text-sm text-gray-500">
=======
                    {/* Structured session list */}
                    <div className="glass-card p-8 border border-brand-pale/10 shadow-lg">
                        <h2 className="text-lg font-bold text-brand-pale font-display">Structured Session Plan</h2>
                        <p className="mb-6 text-sm text-brand-pale/50 mt-1">
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD
                                        className={`w-full rounded-2xl border p-4 text-left transition ${
                                            status === 'current'
                                                ? 'border-purple-300 bg-[#f6f0ff] shadow-sm'
                                                : 'border-purple-100 bg-white hover:border-purple-200 hover:bg-purple-50/60'
=======
                                        className={`w-full rounded-2xl border p-5 text-left transition duration-300 relative overflow-hidden ${
                                            status === 'current'
                                                ? 'border-brand-accent bg-brand-surface/20 shadow-md ring-1 ring-brand-accent/30'
                                                : 'border-brand-pale/10 bg-brand-surface/5 hover:border-brand-pale/25 hover:bg-brand-surface/10'
>>>>>>> learngen-1/feat/updated-session
                                        }`}
                                    >
                                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                            <div className="flex items-start gap-4">
<<<<<<< HEAD
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-purple-300 text-sm font-semibold text-purple-600">
                                                    {phase.id}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className={`text-sm font-bold ${status === 'current' ? 'text-gray-900' : 'text-purple-700'}`}>
                                                            {phase.title}
                                                        </p>
                                                        <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${isTask ? 'bg-purple-50 text-purple-600' : 'bg-amber-50 text-amber-700'}`}>
=======
                                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold
                                                    ${status === 'current' ? 'border-brand-accent text-brand-accent bg-brand-accent/10' : 'border-brand-pale/15 text-brand-pale/45'}`}>
                                                    {phase.id}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2.5">
                                                        <p className={`text-base font-bold font-display ${status === 'current' ? 'text-brand-pale' : 'text-brand-pale/80'}`}>
                                                            {phase.title}
                                                        </p>
                                                        <span className={`rounded-lg px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider 
                                                            ${isTask ? 'bg-brand-mid/40 text-brand-light border border-brand-pale/5' : 'bg-brand-deeper text-brand-accent border border-brand-accent/20'}`}>
>>>>>>> learngen-1/feat/updated-session
                                                            {phase.type}
                                                        </span>
                                                    </div>
                                                    {phase.shortDesc && (
<<<<<<< HEAD
                                                        <p className="mt-1 text-xs text-gray-500">{phase.shortDesc}</p>
                                                    )}
                                                    {phase.goal && (
                                                        <p className="mt-2 text-sm text-gray-600">{phase.goal}</p>
=======
                                                        <p className="mt-1 text-xs text-brand-pale/45 font-medium">{phase.shortDesc}</p>
                                                    )}
                                                    {phase.goal && (
                                                        <p className="mt-2 text-sm text-brand-pale/70">{phase.goal}</p>
>>>>>>> learngen-1/feat/updated-session
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 self-start">
<<<<<<< HEAD
                                                <span className="text-sm text-gray-400">{phase.duration} mins</span>
                                                {status === 'current' && (
                                                    <span className="rounded-xl bg-[#3b1f6e] px-4 py-2 text-xs font-semibold text-white">
=======
                                                <span className="text-xs sm:text-sm text-brand-pale/40 font-semibold uppercase">{phase.duration} mins</span>
                                                {status === 'current' && (
                                                    <span className="rounded-xl bg-brand-accent text-brand-deeper font-bold text-xs px-3 py-1.5 shadow-[0_0_10px_rgba(155,111,212,0.3)] animate-pulse-glow">
>>>>>>> learngen-1/feat/updated-session
                                                        Current
                                                    </span>
                                                )}
                                                {status === 'upcoming' && (
<<<<<<< HEAD
                                                    <span className="rounded-xl border border-purple-200 px-4 py-2 text-xs font-semibold text-purple-500">
=======
                                                    <span className="rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-3 py-1.5 text-xs font-semibold text-brand-pale/60">
>>>>>>> learngen-1/feat/updated-session
                                                        Upcoming
                                                    </span>
                                                )}
                                                {status === 'done' && (
<<<<<<< HEAD
                                                    <span className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-400">
=======
                                                    <span className="rounded-xl border border-brand-pale/5 bg-brand-surface/10 px-3 py-1.5 text-xs font-semibold text-brand-pale/30">
>>>>>>> learngen-1/feat/updated-session
                                                        Done
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {isTask && phase.contentBlocks?.length > 0 && (
<<<<<<< HEAD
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
=======
                                            <div className="mt-5 grid gap-4 md:grid-cols-2 border-t border-brand-pale/5 pt-5">
                                                {phase.contentBlocks.map((block, blockIndex) => (
                                                    <div key={`${phase.id}-plan-block-${blockIndex}`} className="rounded-2xl border border-brand-pale/5 bg-brand-deeper/30 p-4">
                                                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-brand-accent">{block.heading}</p>
                                                        {block.summary && (
                                                            <p className="mt-2 text-sm text-brand-pale/70">{block.summary}</p>
                                                        )}
                                                        {block.bullets.length > 0 && (
                                                            <ul className="mt-3 space-y-2 text-sm text-brand-pale/60 list-none">
                                                                {block.bullets.map((bullet, bulletIndex) => (
                                                                    <li key={`${phase.id}-plan-bullet-${blockIndex}-${bulletIndex}`} className="flex gap-2.5 items-start">
                                                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent/50" />
>>>>>>> learngen-1/feat/updated-session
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