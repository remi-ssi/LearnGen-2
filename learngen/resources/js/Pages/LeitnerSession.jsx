import { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const GENERATED_LEITNER_SESSION_KEY = 'learngen.generatedLeitnerSession';

const BOXES = [
    { id: 1, label: 'Box 1', name: 'New Cards', interval: 1, color: 'bg-[#fff0ee]', badgeBg: 'bg-[#ffd9d4]', badgeText: 'text-[#e05c4a]' },
    { id: 2, label: 'Box 2', name: 'Learning', interval: 2, color: 'bg-[#fff5ec]', badgeBg: 'bg-[#fde8cf]', badgeText: 'text-[#d97c2a]' },
    { id: 3, label: 'Box 3', name: 'Reinforcing', interval: 4, color: 'bg-[#fdfadc]', badgeBg: 'bg-[#faefc0]', badgeText: 'text-[#b8930a]' },
    { id: 4, label: 'Box 4', name: 'Learned', interval: 8, color: 'bg-[#edfff4]', badgeBg: 'bg-[#c0f0d4]', badgeText: 'text-[#2a9c5e]' },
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
        cards,
    };
}

function loadSessionPlan() {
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

export default function LeitnerSession() {
    const [revealed, setRevealed] = useState(false);
    const [reviewTurn, setReviewTurn] = useState(0);
    const [sessionPlan] = useState(loadSessionPlan);
    const [cards, setCards] = useState(sessionPlan.cards);
    const [showHow, setShowHow] = useState(false);

    const currentCard = getCurrentCard(cards, reviewTurn);
    const boxes = getBoxSummary(cards);
    const totalCards = cards.length;

    const totalMastered = boxes.find((b) => b.id === 4)?.count ?? 0;
    const dueCount = cards.filter((card) => card.nextReviewTurn <= reviewTurn).length;
    const progressPct = totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0;

    useEffect(() => {
        if (!currentCard && cards.length > 0) {
            setReviewTurn(getNextReviewTurn(cards, reviewTurn));
            setRevealed(false);
        }
    }, [cards, currentCard, reviewTurn]);

    const handleAnswer = (result) => {
        if (!currentCard) {
            return;
        }

        setCards((previousCards) => previousCards.map((card) => {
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
        }));

        setRevealed(false);
        setReviewTurn((turn) => turn + 1);
    };

    return (
        <AuthenticatedLayout>
            <Head title={sessionPlan.title} />

            <div className="min-h-screen bg-[#f3eeff] px-8 py-10">
                <div className="mx-auto max-w-screen-xl">

                    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <p className="flex items-center gap-2 text-sm text-gray-400">
                                <span>•</span> Study Technique
                            </p>
                            <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-gray-900">
                                {sessionPlan.title}
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm italic text-gray-400">
                                {sessionPlan.overview}
                            </p>
                        </div>

                        <div className="flex items-center gap-5 flex-wrap">
                            <div className="min-w-[240px]">
                                <div className="flex justify-between text-sm font-semibold text-gray-800 mb-1.5">
                                    <span>Deck Progress</span>
                                    <span className="text-purple-600">{progressPct}% Progress</span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-purple-100">
                                    <div
                                        className="h-full rounded-full bg-purple-600 transition-all"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                                <p className="mt-1.5 text-xs text-gray-400">
                                    {totalMastered} / {totalCards} cards in Box 4
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    {dueCount} card{dueCount === 1 ? '' : 's'} due now
                                </p>
                            </div>

                            <button
                                onClick={() => setShowHow((v) => !v)}
                                className="flex items-center gap-2 rounded-full border border-purple-200 bg-white px-5 py-2 text-sm font-semibold text-gray-600 transition hover:border-purple-400"
                            >
                                <span className="h-2.5 w-2.5 rounded-full bg-purple-300" />
                                How it works?
                            </button>
                        </div>
                    </div>

                    {showHow && (
                        <div className="mb-6 rounded-2xl border border-purple-100 bg-white p-5 text-sm text-gray-500 leading-relaxed max-w-2xl">
                            <strong className="text-purple-700">Leitner System:</strong> Cards start in Box 1. Answer <em>Easy</em> to move the card up, <em>Hard</em> to keep it in the same box, and <em>Again</em> to send it back to Box 1. Higher boxes repeat less often using intervals of 1, 2, 4, and 8 turns.
                        </div>
                    )}

                    {/* Leitner Boxes — compact */}
                    <div className="mb-6 rounded-2xl border border-purple-100 bg-white px-5 py-4">
                        <div className="flex items-center gap-4 mb-3">
                            <div>
                                <h2 className="text-sm font-extrabold text-[#3b1f6e]">Leitner Boxes</h2>
                                <p className="text-xs text-gray-400">Cards repeat based on box interval.</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {boxes.map((box) => (
                                <div
                                    key={box.id}
                                    className={`${box.color} flex flex-col items-center gap-1.5 rounded-xl px-3 py-3`}
                                >
                                    <span className={`${box.badgeBg} ${box.badgeText} rounded-full px-3 py-0.5 text-xs font-bold`}>
                                        {box.label}
                                    </span>
                                    <span className="text-xs text-gray-400">{box.name}</span>
                                    <span className="text-3xl font-extrabold text-gray-900">{box.count}</span>
                                    <span className="text-xs font-medium text-gray-400">Every {box.interval} turn{box.interval === 1 ? '' : 's'}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {currentCard ? (
                        <div className="mx-auto max-w-3xl rounded-2xl border border-purple-100 bg-white p-10">
                            <div className="mb-8 flex items-center justify-between">
                                <div>
                                    <span className="text-lg font-extrabold text-purple-700">Question</span>
                                    <p className="text-sm text-gray-400">
                                        Box {currentCard.box} · Repeat every {BOX_INTERVALS[currentCard.box]} turn{BOX_INTERVALS[currentCard.box] === 1 ? '' : 's'}
                                    </p>
                                </div>
                                <span className="rounded-full border border-purple-200 px-4 py-1.5 text-sm text-purple-600">
                                    Turn {reviewTurn + 1}
                                </span>
                            </div>

                            <p
                                className="cursor-pointer text-xl leading-relaxed text-gray-700 pb-8 min-h-[80px]"
                                onClick={() => setRevealed(true)}
                            >
                                {currentCard.question}
                            </p>
                            <hr className="mb-7 border-gray-100" />

                            <div className="mb-8">
                                <p className="mb-2 text-base font-extrabold text-purple-700">Answer</p>
                                {revealed ? (
                                    <p className="text-base leading-relaxed text-gray-500 min-h-[60px]">{currentCard.answer}</p>
                                ) : (
                                    <button
                                        onClick={() => setRevealed(true)}
                                        className="text-base text-purple-400 underline underline-offset-2 hover:text-purple-600"
                                    >
                                        Tap to reveal answer
                                    </button>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleAnswer('again')}
                                    disabled={!revealed}
                                    className="flex-1 rounded-full bg-[#ffd9d4] py-4 text-base font-bold text-[#e05c4a] transition hover:opacity-80 disabled:opacity-40"
                                >
                                    Again
                                </button>
                                <button
                                    onClick={() => handleAnswer('hard')}
                                    disabled={!revealed}
                                    className="flex-1 rounded-full bg-[#fde8cf] py-4 text-base font-bold text-[#d97c2a] transition hover:opacity-80 disabled:opacity-40"
                                >
                                    Hard
                                </button>
                                <button
                                    onClick={() => handleAnswer('easy')}
                                    disabled={!revealed}
                                    className="flex-1 rounded-full bg-[#c0f0d4] py-4 text-base font-bold text-[#2a9c5e] transition hover:opacity-80 disabled:opacity-40"
                                >
                                    Easy
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mx-auto max-w-2xl rounded-2xl border border-purple-100 bg-white p-10 text-center">
                            <p className="text-lg font-bold text-purple-700">All cards are waiting for their next turn.</p>
                            <p className="mt-2 text-sm text-gray-400">The queue is being spaced by Leitner intervals. Keep answering cards to move them through the boxes.</p>
                            <div className="mt-6 flex justify-center gap-3">
                                <Link
                                    href={route('sessions')}
                                    className="rounded-full border border-purple-200 bg-white px-5 py-2.5 text-sm font-semibold text-purple-700 transition hover:border-purple-400"
                                >
                                    Back to Sessions
                                </Link>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
