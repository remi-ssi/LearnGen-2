import { useState, useEffect, useRef } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const sessions = [
    {
        id: 1,
        topic: 'Foundations of System Architecture',
        shortDesc: 'Learn core concepts',
        goal: 'Understand the core concepts and role of software architecture',
        duration: 25,
    },
    {
        id: 2,
        topic: 'Quality Attributes (Non-Functional Requirements)',
        shortDesc: 'Learn key quality attributes and trade-offs',
        goal: 'Identify and apply non-functional requirements in system design',
        duration: 25,
    },
    {
        id: 3,
        topic: 'Architectural Styles Overview',
        shortDesc: 'Monolith, Microservices, Layered, and more',
        goal: 'Compare and contrast common architectural styles',
        duration: 25,
    },
];

export default function PomodoroSession() {
    const [currentSessionIndex, setCurrentSessionIndex] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(sessions[0].duration * 60);
    const [isRunning, setIsRunning] = useState(false);
    const intervalRef = useRef(null);

    const currentSession = sessions[currentSessionIndex];

    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const seconds = String(secondsLeft % 60).padStart(2, '0');

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setSecondsLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current);
                        setIsRunning(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning]);

    const handleStartPause = () => setIsRunning((r) => !r);

    const handleReset = () => {
        setIsRunning(false);
        setSecondsLeft(currentSession.duration * 60);
    };

    const handleSelectSession = (index) => {
        setCurrentSessionIndex(index);
        setIsRunning(false);
        setSecondsLeft(sessions[index].duration * 60);
    };

    const getStatusForIndex = (index) => {
        if (index < currentSessionIndex) return 'done';
        if (index === currentSessionIndex) return 'current';
        return 'upcoming';
    };

    return (
        <AuthenticatedLayout>
            <Head title="Pomodoro Session" />

            <div className="min-h-screen bg-[#f3eeff] px-8 py-10">
                <div className="mx-auto max-w-screen-xl">

                    {/* Header */}
                    <div className="mb-8 flex items-start justify-between">
                        <div>
                            <p className="flex items-center gap-2 text-sm text-gray-400">
                                <span>•</span> Study Technique
                            </p>
                            <h1 className="mt-1 font-bold text-4xl text-gray-900">
                                Pomodoro Session
                            </h1>
                            <p className="mt-2 text-sm text-gray-400">
                                Stay focused. Take breaks. Learn effectively.
                            </p>
                        </div>
                        <span className="rounded-xl bg-red-100 px-5 py-2 text-sm font-semibold text-red-600">
                            Hard
                        </span>
                    </div>

                    {/* Timer + Current Session */}
                    <div className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-2">

                        {/* Timer Card */}
                        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#ede0ff] px-8 py-10">
                            <div className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-[3px] border-purple-600">
                                <span className="text-sm text-gray-400">Focus Time</span>
                                <span className="mt-1 text-5xl font-bold text-gray-900 tabular-nums">
                                    {minutes}:{seconds}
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
                        </div>

                        {/* Current Session Info */}
                        <div className="rounded-2xl border border-purple-100 bg-white p-7">
                            <div className="mb-5 flex items-center justify-between">
                                <span className="font-bold text-gray-900">Current Session</span>
                                <span className="rounded-xl border border-purple-300 px-4 py-1.5 text-sm text-purple-600">
                                    {currentSessionIndex + 1} of {sessions.length}
                                </span>
                            </div>
                            <p className="text-xs text-gray-400">Topic</p>
                            <p className="mt-1 font-bold text-purple-700">{currentSession.topic}</p>
                            <p className="mt-4 text-xs text-gray-400">Goal</p>
                            <p className="mt-1 text-sm leading-relaxed text-gray-500">{currentSession.goal}</p>
                        </div>
                    </div>

                    {/* Session Plan */}
                    <div className="rounded-2xl border border-purple-100 bg-white p-7">
                        <h2 className="mb-5 font-bold text-gray-900">Session Plan</h2>
                        <div className="divide-y divide-purple-50">
                            {sessions.map((session, index) => {
                                const status = getStatusForIndex(index);
                                return (
                                    <button
                                        key={session.id}
                                        onClick={() => handleSelectSession(index)}
                                        className={`flex w-full items-center gap-4 py-4 text-left transition ${
                                            status === 'current' ? 'bg-[#f6f0ff] -mx-2 px-2 rounded-xl' : 'hover:bg-purple-50 rounded-xl -mx-2 px-2'
                                        }`}
                                    >
                                        {/* Number bubble */}
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-purple-300 text-sm font-semibold text-purple-600">
                                            {session.id}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1">
                                            <p className={`font-bold text-sm ${
                                                status === 'current' ? 'text-gray-900' : 'text-purple-600'
                                            }`}>
                                                {session.topic}
                                            </p>
                                            <p className="mt-0.5 text-xs text-gray-400">{session.shortDesc}</p>
                                        </div>

                                        {/* Duration */}
                                        <span className="mr-3 text-sm text-gray-400">{session.duration}mins</span>

                                        {/* Status badge */}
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