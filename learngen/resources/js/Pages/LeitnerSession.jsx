import { useEffect, useRef, useState, useCallback } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';

const GENERATED_LEITNER_SESSION_KEY = 'learngen.generatedLeitnerSession';

const BOXES = [
    { id: 1, label: 'Box 1', name: 'New Cards', interval: 1, color: 'bg-red-950/20 border-red-500/15', badgeBg: 'bg-red-500/20', badgeText: 'text-red-400' },
    { id: 2, label: 'Box 2', name: 'Learning', interval: 2, color: 'bg-orange-950/20 border-orange-500/15', badgeBg: 'bg-orange-500/20', badgeText: 'text-orange-400' },
    { id: 3, label: 'Box 3', name: 'Reinforcing', interval: 4, color: 'bg-yellow-950/20 border-yellow-500/15', badgeBg: 'bg-yellow-500/20', badgeText: 'text-yellow-400' },
    { id: 4, label: 'Box 4', name: 'Learned', interval: 8, color: 'bg-green-950/20 border-green-500/15', badgeBg: 'bg-green-500/20', badgeText: 'text-green-400' },
];

const BOX_INTERVALS = BOXES.reduce((accumulator, box) => {
    accumulator[box.id] = box.interval;
    return accumulator;
}, {});

const DEFAULT_SESSION = {
    title: 'Leitner Session',
    technique: 'leitner',
    difficulty: 'medium',
    overview: 'Review flashcards according to their box interval and move them based on how well you understood each card.',
    focusAreas: ['Recall', 'Retention', 'Box progression'],
    cards: [
        {
            id: 1,
            question: 'What is active recall?',
            answer: 'Active recall is the practice of retrieving information from memory without looking at the answer first.',
            box: 1,
            nextReviewTurn: 0,
        },
        {
            id: 2,
            question: 'What does the Leitner system do?',
            answer: 'It spaces review based on performance so stronger cards are shown less often and weaker cards come back sooner.',
            box: 1,
            nextReviewTurn: 0,
        },
    ],
};

function clampBox(box) {
    return Math.min(4, Math.max(1, Number(box) || 1));
}

function normalizeCards(cards) {
    if (!Array.isArray(cards) || cards.length === 0) {
        return DEFAULT_SESSION.cards;
    }

    return cards.map((card, index) => {
        const box = clampBox(card?.box);

        return {
            id: Number(card?.id) || index + 1,
            question: String(card?.question ?? `Card ${index + 1}`),
            answer: String(card?.answer ?? ''),
            box,
            nextReviewTurn: Number.isFinite(Number(card?.nextReviewTurn)) ? Number(card.nextReviewTurn) : 0,
        };
    });
}

function normalizeSession(plan) {
    const cards = normalizeCards(plan?.cards);

    return {
        title: String(plan?.title ?? DEFAULT_SESSION.title),
        technique: String(plan?.technique ?? 'leitner'),
        difficulty: String(plan?.difficulty ?? DEFAULT_SESSION.difficulty),
        overview: String(plan?.overview ?? DEFAULT_SESSION.overview),
        focusAreas: Array.isArray(plan?.focusAreas) ? plan.focusAreas.map(String) : [],
        cardCount: Number(plan?.cardCount) || cards.length,
        reviewTurn: Number.isFinite(Number(plan?.reviewTurn)) ? Number(plan.reviewTurn) : 0,
        cards,
    };
}

function loadSessionPlan(serverPlan = null) {
    if (serverPlan && Object.keys(serverPlan).length > 0) {
        return normalizeSession(serverPlan);
    }

    if (typeof window === 'undefined') {
        return DEFAULT_SESSION;
    }

    const storedPlan = window.sessionStorage.getItem(GENERATED_LEITNER_SESSION_KEY);

    if (!storedPlan) {
        return DEFAULT_SESSION;
    }

    try {
        return normalizeSession(JSON.parse(storedPlan));
    } catch {
        return DEFAULT_SESSION;
    }
}

function getBoxSummary(cards) {
    return BOXES.map((box) => ({
        ...box,
        count: cards.filter((card) => card.box === box.id).length,
    }));
}

function getCurrentCard(cards, reviewTurn) {
    return [...cards]
        .filter((card) => card.nextReviewTurn <= reviewTurn)
        .sort((left, right) => {
            if (left.nextReviewTurn !== right.nextReviewTurn) {
                return left.nextReviewTurn - right.nextReviewTurn;
            }

            if (left.box !== right.box) {
                return left.box - right.box;
            }

            return left.id - right.id;
        })[0] ?? null;
}

function getNextReviewTurn(cards, reviewTurn) {
    const upcomingTurns = cards
        .map((card) => card.nextReviewTurn)
        .filter((turn) => turn > reviewTurn);

    if (upcomingTurns.length === 0) {
        return reviewTurn;
    }

    return Math.min(...upcomingTurns);
}

export default function LeitnerSession({ sessionPlan: initialSessionPlan = null, sessionRecord = null }) {
    const [revealed, setRevealed] = useState(false);
    const [sessionPlan] = useState(() => loadSessionPlan(initialSessionPlan));
    const [cards, setCards] = useState(sessionPlan.cards);
    // Restore reviewTurn from last saved state if available
    const [reviewTurn, setReviewTurn] = useState(() => {
        const saved = loadSessionPlan(initialSessionPlan);
        return Number.isFinite(Number(saved?.reviewTurn)) ? Number(saved.reviewTurn) : 0;
    });
    const [showHow, setShowHow] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const saveTimerRef = useRef(null);
    const { url, props } = usePage();
    const from = props.from || 'sessions';
    const exitHref = from === 'library' ? route('library') : route('sessions');
    const isViewOnly = ['Completed', 'Terminated'].includes(sessionRecord?.status);

    const currentCard = getCurrentCard(cards, reviewTurn);
    const boxes = getBoxSummary(cards);
    const totalCards = cards.length;

    const totalMastered = boxes.find((b) => b.id === 4)?.count ?? 0;
    const dueCount = cards.filter((card) => card.nextReviewTurn <= reviewTurn).length;
    const progressPct = totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0;
    const isAllMastered = totalCards > 0 && totalMastered === totalCards;

    // Extract session ID from session record
    const sessionId = sessionRecord?.id;

    // ── Refs always holding latest card/turn state for use in event callbacks ──
    const cardsRef = useRef(cards);
    const reviewTurnRef = useRef(reviewTurn);
    useEffect(() => { cardsRef.current = cards; }, [cards]);
    useEffect(() => { reviewTurnRef.current = reviewTurn; }, [reviewTurn]);

    // Auto-save card progress to the server (debounced 400 ms)
    const saveProgressToServer = (latestCards, latestReviewTurn) => {
        if (!sessionId || isViewOnly) return;

        if (saveTimerRef.current) {
            clearTimeout(saveTimerRef.current);
        }

        saveTimerRef.current = setTimeout(async () => {
            try {
                await window.axios.post(
                    route('session.leitner.saveProgress', { session: sessionId }),
                    { cards: latestCards, reviewTurn: latestReviewTurn }
                );
            } catch {
                // Silent fail — progress will be retried on next answer
            }
        }, 400);
    };

    // ── Immediate save helper (flushes debounce, returns a promise) ──────────
    const saveNow = useCallback(() => {
        if (!sessionId || isViewOnly) return Promise.resolve();
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        return window.axios.post(
            route('session.leitner.saveProgress', { session: sessionId }),
            { cards: cardsRef.current, reviewTurn: reviewTurnRef.current }
        ).catch((e) => console.warn('Leitner auto-save failed', e));
    }, [sessionId, isViewOnly]);

    // ── Beacon save via fetch keepalive (works during page unload) ──────────
    const beaconSave = useCallback(() => {
        if (!sessionId || isViewOnly) return;
        const url = route('session.leitner.saveProgress', { session: sessionId });
        const body = JSON.stringify({
            cards: cardsRef.current,
            reviewTurn: reviewTurnRef.current,
        });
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

    // ── Save when tab is hidden (user switches away) ─────────────────────────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const handler = () => { if (document.visibilityState === 'hidden') saveNow(); };
        document.addEventListener('visibilitychange', handler);
        return () => document.removeEventListener('visibilitychange', handler);
    }, [sessionId, isViewOnly, saveNow]);

    // ── Save before the browser unloads (back/forward/close/refresh) ─────────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const handler = () => beaconSave();
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [sessionId, isViewOnly, beaconSave]);

    // ── Save before Inertia navigates away (SPA link clicks) ───────────────
    useEffect(() => {
        if (!sessionId || isViewOnly) return;
        const removeListener = router.on('before', () => { saveNow(); });
        return removeListener;
    }, [sessionId, isViewOnly, saveNow]);

    useEffect(() => {
        if (!currentCard && cards.length > 0) {
            if (isAllMastered) return;
            setReviewTurn(getNextReviewTurn(cards, reviewTurn));
            setRevealed(false);
        }
    }, [cards, currentCard, reviewTurn, isAllMastered]);

    const handleCompleteSession = async () => {
        if (!sessionId) {
            setErrorMessage('Session ID not found. Unable to complete session on server.');
            return;
        }

        // Flush any pending debounced save before completing
        if (saveTimerRef.current) {
            clearTimeout(saveTimerRef.current);
        }

        setIsCompleting(true);
        setErrorMessage(null);
        try {
            await window.axios.post(
                route('session.complete', { session: sessionId }),
                { cards, reviewTurn }
            );

            setIsCompleted(true);
        } catch (error) {
            console.error('Error completing session:', error);
            setErrorMessage('Failed to complete session on server.');
        } finally {
            setIsCompleting(false);
        }
    };

    useEffect(() => {
        if (isAllMastered && !isCompleted && !isCompleting && sessionId && sessionRecord?.status !== 'Completed') {
            handleCompleteSession();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAllMastered, isCompleted, isCompleting, sessionId]);

    const handleAnswer = (result) => {
        if (!currentCard) {
            return;
        }

        const nextTurn = reviewTurn + 1;

        const updatedCards = cards.map((card) => {
            if (card.id !== currentCard.id) {
                return card;
            }

            const nextBox =
                result === 'easy' ? Math.min(card.box + 1, 4) :
                    result === 'hard' ? card.box :
                        1;

            return {
                ...card,
                box: nextBox,
                nextReviewTurn: reviewTurn + BOX_INTERVALS[nextBox],
            };
        });

        setCards(updatedCards);
        setRevealed(false);
        setReviewTurn(nextTurn);

        // Persist card state after every answer
        saveProgressToServer(updatedCards, nextTurn);
    };

    if (isCompleted) {
        return (
            <AuthenticatedLayout>
                <Head title="Session Completed" />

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
                                    </svg>
                                </div>
                            </div>

                            <h1 className="text-4xl font-bold text-brand-pale mb-3 font-display">Session Completed!</h1>
                            <p className="text-base text-brand-pale/60 mb-8 font-medium">Great work! You've completed your Leitner session.</p>

                            <div className="mb-8 space-y-4 rounded-2xl border border-brand-pale/10 bg-brand-surface/10 p-6">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-pale/60 font-semibold uppercase tracking-wider">Cards Mastered (Box 4)</span>
                                    <span className="font-bold text-brand-light text-base">{totalMastered} / {totalCards}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-pale/60 font-semibold uppercase tracking-wider">Progress</span>
                                    <span className="font-bold text-brand-light text-base">{progressPct}%</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <Link
                                    href={exitHref}
                                    className="flex-1 rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-6 py-3.5 text-sm font-bold text-brand-pale transition-all hover:bg-brand-surface/50 hover:border-brand-accent/30 text-center"
                                >
                                    Back to Sessions
                                </Link>
                                <Link
                                    href={route('sessions.leitner.show', { session: sessionId })}
                                    className="flex-1 rounded-xl bg-brand-accent px-6 py-3.5 text-sm font-bold text-brand-deeper transition-all hover:bg-brand-light shadow-[0_0_15px_rgba(155,111,212,0.35)] text-center"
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

    return (
        <AuthenticatedLayout>
            <Head title={sessionPlan.title} />

            <div className="min-h-screen bg-brand-deep px-8 py-10 relative">
                <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                <div className="mx-auto max-w-screen-xl relative z-10">

                    {errorMessage && (
                        <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-950/20 p-4 text-sm text-red-400 flex items-start gap-3 shadow-md">
                            <svg className="h-5 w-5 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="flex-1 flex justify-between items-center">
                                <span className="font-semibold">{errorMessage}</span>
                                <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-red-200 font-bold ml-2 text-lg">×</button>
                            </div>
                        </div>
                    )}

                    {!sessionId && (
                        <div className="mb-6 rounded-2xl border border-amber-500/25 bg-amber-950/25 p-4 text-xs sm:text-sm text-amber-400 flex items-start gap-3 shadow-md backdrop-blur-md">
                            <svg className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <div>
                                <strong className="font-bold">Temporary Session:</strong> This session is loaded from browser storage and is not saved to the database. If you leave or refresh, your progress may be lost.
                            </div>
                        </div>
                    )}

                    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <p className="flex items-center gap-2 text-xs sm:text-sm text-brand-pale/40 font-bold uppercase tracking-widest">
                                <Link href={exitHref} className="flex items-center gap-1 text-brand-pale/60 hover:text-brand-accent transition-colors">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                                    Exit
                                </Link>
                                <span>•</span> Study Technique
                            </p>
                            <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-pale font-display">
                                {sessionPlan.title}
                            </h1>
                        </div>

                        {isViewOnly && (
                            <div className="w-full mb-2 rounded-2xl border border-amber-500/25 bg-amber-950/25 p-4 text-xs sm:text-sm text-amber-400 flex items-start gap-3 shadow-md backdrop-blur-md">
                                <svg className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <strong className="font-bold">View Only:</strong> This session has ended. You can view the cards but cannot make progress.
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-5 flex-wrap">
                            <div className="min-w-[240px]">
                                <div className="flex justify-between text-xs sm:text-sm font-semibold text-brand-pale mb-1.5 uppercase tracking-wider">

                                    <span className="text-brand-accent font-bold"> Deck Progress:<span className="text-white"> {progressPct}% </span> Completed</span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-surface/40 border border-brand-pale/5">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-brand-mid to-brand-accent transition-all duration-500 shadow-[0_0_10px_rgba(155,111,212,0.3)]"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                                <div className="flex justify-between mt-2 text-xs text-brand-pale/45 font-semibold uppercase tracking-wider">
                                    <span>{totalMastered} / {totalCards} mastered</span>
                                    <span>{dueCount} due card{dueCount === 1 ? '' : 's'}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowHow((v) => !v)}
                                className="flex items-center gap-2 rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-5 py-2 text-xs sm:text-sm font-bold text-brand-pale transition hover:border-brand-accent/30 hover:bg-brand-surface/50"
                            >
                                <span className="h-2 w-2 rounded-full bg-brand-accent animate-pulse" />
                                How it works?
                            </button>
                        </div>
                    </div>

                    {showHow && (
                        <div className="mb-6 rounded-2xl border border-brand-pale/10 bg-brand-surface/25 p-5 text-xs sm:text-sm text-brand-pale/75 leading-relaxed max-w-2xl animate-fade-in shadow-md">
                            <strong className="text-brand-accent font-bold">Leitner System:</strong> Cards start in Box 1. Answer <em>Easy</em> to move the card up, <em>Hard</em> to keep it in the same box, and <em>Again</em> to send it back to Box 1. Higher boxes repeat less often using intervals of 1, 2, 4, and 8 turns.
                        </div>
                    )}

                    {/* Leitner Boxes — compact */}
                    <div className="mb-8 rounded-2xl border border-brand-pale/10 bg-brand-surface/10 px-5 py-5 shadow-lg">
                        <div className="mb-4">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-pale font-display">Leitner Boxes</h2>
                            <p className="text-xs text-brand-pale/45 mt-0.5">Cards repeat based on box interval.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                            {boxes.map((box) => (
                                <div
                                    key={box.id}
                                    className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-4 bg-brand-surface/15 shadow-sm transition-all duration-300 ${box.color}`}
                                >
                                    <span className={`${box.badgeBg} ${box.badgeText} rounded-lg px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide`}>
                                        {box.label}
                                    </span>
                                    <span className="text-[11px] font-bold text-brand-pale/50 uppercase tracking-wider">{box.name}</span>
                                    <span className="text-3xl font-extrabold text-brand-pale font-display">{box.count}</span>
                                    <span className="text-[10px] font-semibold uppercase text-brand-pale/30">Every {box.interval} turn{box.interval === 1 ? '' : 's'}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {currentCard ? (
                        <div className="mx-auto max-w-3xl glass-card p-8 sm:p-10 border border-brand-pale/10 shadow-2xl transition-all duration-350">
                            <div className="mb-8 flex items-center justify-between">
                                <div>
                                    <span className="text-sm font-bold uppercase tracking-[2px] text-brand-accent">Question</span>
                                    <p className="text-xs text-brand-pale/40 mt-1 font-semibold">
                                        Box {currentCard.box} · Repeat every {BOX_INTERVALS[currentCard.box]} turn{BOX_INTERVALS[currentCard.box] === 1 ? '' : 's'}
                                    </p>
                                </div>
                                <span className="rounded-full border border-brand-pale/10 bg-brand-surface/30 px-4 py-1.5 text-xs font-semibold text-brand-pale">
                                    Turn {reviewTurn + 1}
                                </span>
                            </div>

                            <p
                                className="cursor-pointer text-lg sm:text-xl leading-relaxed text-brand-pale pb-6 min-h-[80px] font-display hover:text-brand-light transition-colors"
                                onClick={() => setRevealed(true)}
                            >
                                {currentCard.question}
                            </p>

                            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${revealed ? 'max-h-[500px] opacity-100 border-t border-brand-pale/10 pt-6 mt-4' : 'max-h-0 opacity-0'}`}>
                                <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-brand-accent">Answer</p>
                                <p className="text-sm sm:text-base leading-relaxed text-brand-pale/85 min-h-[60px]">{currentCard.answer}</p>
                            </div>

                            {!revealed && (
                                <div className="flex justify-center border-t border-brand-pale/5 pt-6 mt-4">
                                    <button
                                        onClick={() => setRevealed(true)}
                                        className="text-xs sm:text-sm font-bold uppercase tracking-wider text-brand-accent hover:text-brand-light transition-colors py-2 px-4 rounded-xl hover:bg-brand-surface/20"
                                    >
                                        Tap to reveal answer
                                    </button>
                                </div>
                            )}

                            <div className="flex gap-3 mt-8">
                                <button
                                    onClick={() => handleAnswer('again')}
                                    disabled={!revealed || isViewOnly}
                                    className="flex-1 rounded-xl bg-red-500/10 border border-red-500/20 py-3.5 text-xs sm:text-sm font-bold text-red-400 transition-all hover:bg-red-500/20 hover:text-red-300 hover:shadow-[0_0_12px_rgba(239,68,68,0.2)] disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    Again
                                </button>
                                <button
                                    onClick={() => handleAnswer('hard')}
                                    disabled={!revealed || isViewOnly}
                                    className="flex-1 rounded-xl bg-orange-500/10 border border-orange-500/20 py-3.5 text-xs sm:text-sm font-bold text-orange-400 transition-all hover:bg-orange-500/20 hover:text-orange-300 hover:shadow-[0_0_12px_rgba(249,115,22,0.2)] disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    Hard
                                </button>
                                <button
                                    onClick={() => handleAnswer('easy')}
                                    disabled={!revealed || isViewOnly}
                                    className="flex-1 rounded-xl bg-green-500/10 border border-green-500/20 py-3.5 text-xs sm:text-sm font-bold text-green-400 transition-all hover:bg-green-500/20 hover:text-green-300 hover:shadow-[0_0_12px_rgba(34,197,94,0.2)] disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    Easy
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mx-auto max-w-2xl glass-card p-10 text-center border border-brand-pale/10 shadow-2xl">
                            <div className="w-16 h-16 rounded-full bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center mb-6 mx-auto text-brand-accent animate-float">
                                ⏳
                            </div>
                            <h3 className="text-xl font-bold text-brand-pale font-display mb-2">All cards spaced</h3>
                            <p className="mt-2 text-sm text-brand-pale/60 max-w-md mx-auto leading-relaxed">The queue is spaced by Leitner intervals. When card intervals pass, they will return to the active review queue.</p>
                            <div className="mt-8 flex justify-center gap-4">
                                <Link
                                    href={exitHref}
                                    className="rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-5 py-2.5 text-xs sm:text-sm font-bold text-brand-pale transition-all hover:border-brand-accent/30 hover:bg-brand-surface/50"
                                >
                                    Back to Sessions
                                </Link>
                                {!isViewOnly && (
                                    <button
                                        onClick={handleCompleteSession}
                                        disabled={isCompleting}
                                        className="rounded-xl bg-green-600 hover:bg-green-500 text-white px-7 py-2.5 text-xs sm:text-sm font-bold transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:-translate-y-0.5 duration-300 disabled:opacity-50 disabled:pointer-events-none"
                                    >
                                        {isCompleting ? 'Completing...' : 'Complete Session'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
