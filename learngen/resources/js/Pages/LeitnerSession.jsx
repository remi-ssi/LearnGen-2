import { useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const BOXES = [
    { id: 1, label: 'Box 1', name: 'New Cards',    count: 12, color: 'bg-[#fff0ee]', badgeBg: 'bg-[#ffd9d4]', badgeText: 'text-[#e05c4a]' },
    { id: 2, label: 'Box 2', name: 'Learning',     count: 8,  color: 'bg-[#fff5ec]', badgeBg: 'bg-[#fde8cf]', badgeText: 'text-[#d97c2a]' },
    { id: 3, label: 'Box 3', name: 'Reinforcing',  count: 5,  color: 'bg-[#fdfadc]', badgeBg: 'bg-[#faefc0]', badgeText: 'text-[#b8930a]' },
    { id: 4, label: 'Box 4', name: 'Learned',      count: 2,  color: 'bg-[#edfff4]', badgeBg: 'bg-[#c0f0d4]', badgeText: 'text-[#2a9c5e]' },
];

const CARDS = [
    {
        id: 1,
        question: 'What is software architecture?',
        answer: 'Software architecture is a fundamental set of decisions about the organization of a software system...',
        box: 1,
    },
    {
        id: 2,
        question: 'What are quality attributes?',
        answer: 'Quality attributes (non-functional requirements) are measurable properties of a system...',
        box: 1,
    },
    // add more cards as needed
];

export default function LeitnerSession() {
    const [cardIndex, setCardIndex] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [boxes, setBoxes] = useState(BOXES);
    const [cards, setCards] = useState(CARDS);
    const [showHow, setShowHow] = useState(false);

    const currentCard = cards[cardIndex];
    const totalCards = cards.filter((c) => c.box === 1).length; // Box 1 = active queue

    const totalMastered = boxes.find((b) => b.id === 4)?.count ?? 0;
    const totalCards27 = boxes.reduce((acc, b) => acc + b.count, 0);
    const progressPct = Math.round((totalMastered / totalCards27) * 100);

    const handleAnswer = (result) => {
        // result: 'again' | 'hard' | 'easy'
        setCards((prev) =>
            prev.map((c, i) => {
                if (i !== cardIndex) return c;
                const nextBox =
                    result === 'easy' ? Math.min(c.box + 1, 4) :
                    result === 'hard' ? c.box :
                    Math.max(c.box - 1, 1);
                return { ...c, box: nextBox };
            })
        );
        setRevealed(false);
        setCardIndex((prev) => (prev + 1) % cards.length);
    };

    return (
        <AuthenticatedLayout>
            <Head title="Leitner Session" />

            <div className="min-h-screen bg-[#f3eeff] px-8 py-10">
                <div className="mx-auto max-w-screen-xl">

                    {/* ── Header ── */}
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                        {/* Left: title block */}
                        <div>
                            <p className="flex items-center gap-2 text-sm text-gray-400">
                                <span>•</span> Study Technique
                            </p>
                            <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-gray-900">
                                Leitner Flashcard
                            </h1>
                            <p className="mt-1 text-sm italic text-gray-400">
                                Review. Repeat. Retain
                            </p>
                        </div>

                        {/* Right: progress + how it works */}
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
                                    {totalMastered} / {totalCards27} cards mastered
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

                    {/* ── How it works tooltip ── */}
                    {showHow && (
                        <div className="mb-6 rounded-2xl border border-purple-100 bg-white p-5 text-sm text-gray-500 leading-relaxed max-w-2xl">
                            <strong className="text-purple-700">Leitner System:</strong> Cards start in Box 1. Answer <em>Easy</em> → card moves up a box. Answer <em>Hard</em> → stays. Answer <em>Again</em> → drops back to Box 1. Cards in Box 4 are mastered!
                        </div>
                    )}

                    {/* ── Leitner Boxes ── */}
                    <div className="mb-6 rounded-2xl border border-purple-100 bg-white p-7">
                        <h2 className="text-base font-extrabold text-[#3b1f6e]">Leitner Boxed</h2>
                        <p className="mb-5 mt-1 text-sm text-gray-400">
                            Cards are promoted to the next boxes when you answered correctly.
                        </p>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {boxes.map((box) => (
                                <div
                                    key={box.id}
                                    className={`${box.color} flex flex-col items-center gap-2.5 rounded-2xl px-4 py-5`}
                                >
                                    <span className={`${box.badgeBg} ${box.badgeText} rounded-full px-4 py-1 text-sm font-bold`}>
                                        {box.label}
                                    </span>
                                    <span className="text-sm text-gray-400">{box.name}</span>
                                    <span className="text-4xl font-extrabold text-gray-900">{box.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Flashcard ── */}
                    {currentCard ? (
                        <div className="mx-auto max-w-2xl rounded-2xl border border-purple-100 bg-white p-7">
                            {/* Card header */}
                            <div className="mb-6 flex items-center justify-between">
                                <span className="text-base font-extrabold text-purple-700">Question</span>
                                <span className="rounded-full border border-purple-200 px-4 py-1.5 text-sm text-purple-600">
                                    {cardIndex + 1} of {cards.length}
                                </span>
                            </div>

                            {/* Question */}
                            <p
                                className="cursor-pointer text-base text-gray-400 pb-6"
                                onClick={() => setRevealed(true)}
                            >
                                {currentCard.question}
                            </p>
                            <hr className="mb-5 border-gray-100" />

                            {/* Answer */}
                            <div className="mb-6">
                                <p className="mb-1.5 text-sm font-extrabold text-purple-700">Answer</p>
                                {revealed ? (
                                    <p className="text-sm leading-relaxed text-gray-500">{currentCard.answer}</p>
                                ) : (
                                    <button
                                        onClick={() => setRevealed(true)}
                                        className="text-sm text-purple-400 underline underline-offset-2 hover:text-purple-600"
                                    >
                                        Tap to reveal answer
                                    </button>
                                )}
                            </div>

                            {/* Action buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleAnswer('again')}
                                    disabled={!revealed}
                                    className="flex-1 rounded-full bg-[#ffd9d4] py-3.5 text-sm font-bold text-[#e05c4a] transition hover:opacity-80 disabled:opacity-40"
                                >
                                    Again
                                </button>
                                <button
                                    onClick={() => handleAnswer('hard')}
                                    disabled={!revealed}
                                    className="flex-1 rounded-full bg-[#fde8cf] py-3.5 text-sm font-bold text-[#d97c2a] transition hover:opacity-80 disabled:opacity-40"
                                >
                                    Hard
                                </button>
                                <button
                                    onClick={() => handleAnswer('easy')}
                                    disabled={!revealed}
                                    className="flex-1 rounded-full bg-[#c0f0d4] py-3.5 text-sm font-bold text-[#2a9c5e] transition hover:opacity-80 disabled:opacity-40"
                                >
                                    Easy
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mx-auto max-w-2xl rounded-2xl border border-purple-100 bg-white p-10 text-center">
                            <p className="text-lg font-bold text-purple-700">🎉 All cards reviewed!</p>
                            <p className="mt-2 text-sm text-gray-400">Come back tomorrow for your next review session.</p>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}