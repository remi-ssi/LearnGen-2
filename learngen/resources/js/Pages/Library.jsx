import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown, BookOpen, Clock, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const statusStyles = {
    'In Progress': {
        statusColor: 'text-yellow-500',
        dotColor: 'bg-yellow-400',
        ring: 'ring-yellow-200',
    },
    Completed: {
        statusColor: 'text-green-500',
        dotColor: 'bg-green-400',
        ring: 'ring-green-200',
    },
    Terminated: {
        statusColor: 'text-red-500',
        dotColor: 'bg-red-400',
        ring: 'ring-red-200',
    },
};

function ProgressBar({ value }) {
    return (
        <div className="flex items-center gap-3 w-full">
            <span className="text-sm font-bold text-brand-mid min-w-[36px]">{value}%</span>
            <div className="flex-1 h-2 rounded-full bg-[#E0C8FF] overflow-hidden">
                <div
                    className="h-full rounded-full bg-brand-mid transition-all duration-700"
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );
}

function SessionCard({ session }) {
    const styles = statusStyles[session.status] ?? statusStyles['In Progress'];

    return (
        <div className="bg-white rounded-2xl border-2 border-brand-pale/40 px-6 py-5 shadow-md hover:border-[#9B6FD4]/70 hover:-translate-y-0.5 transition-all duration-200 group">
            <div className="flex items-start gap-4">
                {/* Thumbnail */}
                <div className="w-11 h-12 rounded-xl bg-[#E0C8FF]/60 group-hover:border-default flex items-center justify-center flex-shrink-0 transition-colors duration-200">
                    <BookOpen className="h-5 w-5 text-brand-accent" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Top row: title + progress + duration */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div>
                            <h3 className="font-sans font-semibold text-brand-mid text-base leading-tight">
                                {session.title}
                            </h3>
                            <p className="text-xs text-brand-accent/70 mt-0.5 font-medium">
                                {session.technique}
                            </p>
                            <p className="text-xs text-brand-accent/40 mt-1">
                                {session.date}
                            </p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-1.5 sm:min-w-[220px]">
                            <span className="flex items-center gap-1.5 text-xs text-brand-accent/50">
                                <Clock className="h-3 w-3" />
                                {session.duration}
                            </span>
                            <ProgressBar value={session.progress} />
                        </div>
                    </div>

                    {/* Footer row: status + view link */}
                    <div className="flex items-center justify-between mt-4">
                        <span className={`flex items-center gap-1.5 text-xs font-semibold ${styles.statusColor}`}>
                            <span className={`w-2 h-2 rounded-full ring-2 ${styles.dotColor} ${styles.ring}`} />
                            {session.status}
                        </span>
                        <Link href={route('history')} className="flex items-center gap-1 text-xs font-semibold text-brand-accent hover:text-brand-mid transition-colors">
                            View Session <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function MyLibrary({ sessions = [], title = 'My Library', description = 'Browse and manage all your generated study sessions.' }) {
    const [activeTab, setActiveTab] = useState('all');

    const filtered = sessions.filter((s) => {
        if (activeTab === 'all') return true;
        if (activeTab === 'completed') return s.status === 'Completed';
        if (activeTab === 'in progress') return s.status === 'In Progress';
        if (activeTab === 'terminated') return s.status === 'Terminated';
        return true;
    });

    return (
        <AuthenticatedLayout>
            <Head title="My Library" />

            <div className="min-h-screen bg-[#f8f4ff] font-sans">

                {/* Sticky header */}
                <div className="sticky top-0 z-10 bg-[#f8f4ff]/80 backdrop-blur-md border-b border-brand-pale/40 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="fade-up">
                            <p className="section-label">{title === 'Session History' ? 'History' : 'Library'}</p>
                            <h1 className="font-sans text-3xl font-semibold text-brand-mid mt-0.5">
                                {title}
                            </h1>
                            <p className="mt-1 text-sm text-brand-accent/60">
                                {description}
                            </p>
                        </div>

                        <Link
                            href={route('sessions')}
                            className="flex items-center gap-2 bg-overlay hover:bg-brand-overlay text-white
                                px-5 py-2.5 rounded-xl font-medium text-sm transition-all active:scale-95 shadow-sm
                                shadow-brand-mid/20 hover:shadow-brand-overlay/30 w-full sm:w-auto justify-center"
                        >
                            <Plus className="h-4 w-4" /> Generate Session
                        </Link>
                    </div>
                </div>

                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 space-y-6">

                    {/* Search + filter row */}
                    <div className="flex flex-col sm:flex-row gap-3 fade-up delay-100">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick search…"
                                className="w-full h-[42px] bg-white border border-brand-pale/50 rounded-xl px-4 text-sm
                                    text-brand-mid placeholder:text-brand-accent/30 focus:outline-none focus:border-brand-accent/50 focus:ring-2 focus:ring-brand-pale/40 transition-all shadow-sm"
                            />
                        </div>

                        <div className="flex items-center gap-2 bg-white border border-brand-pale/50 rounded-xl px-4 shadow-sm h-[42px]">
                            <Filter className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-accent/60 whitespace-nowrap">Filter by:</span>
                            <select className="bg-transparent text-brand-mid text-sm focus:outline-none cursor-pointer appearance-none border-none h-full">
                                <option>Type</option>
                                <option>Subject</option>
                                <option>Status</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2 bg-white border border-brand-pale/50 rounded-xl px-4 shadow-sm h-[42px]">
                            <ArrowUpDown className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-accent/60 whitespace-nowrap">Sort by:</span>
                            <select className="bg-transparent text-brand-mid text-sm focus:outline-none cursor-pointer appearance-none border-none h-full">
                                <option>Date</option>
                                <option>Name</option>
                                <option>Progress</option>
                            </select>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 border-b border-brand-pale/40 fade-up delay-100 overflow-x-auto">
                        {['all', 'in progress', 'completed', 'terminated'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px whitespace-nowrap
                                    ${activeTab === tab
                                        ? 'border-brand-accent text-brand-accent'
                                        : 'border-transparent text-brand-accent/40 hover:text-brand-accent/70'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Session cards or empty state */}
                    {filtered.length > 0 ? (
                        <div className="flex flex-col gap-4 fade-up delay-200">
                            {filtered.map((session) => (
                                <SessionCard key={session.id} session={session} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-24 text-center fade-up delay-200">
                            <div className="w-20 h-20 rounded-2xl bg-brand-pale/30 border border-brand-pale/50 flex items-center justify-center mb-6 shadow-sm">
                                <span className="text-4xl">📚</span>
                            </div>
                            <h3 className="font-sans text-2xl font-semibold text-brand-mid mb-2">No sessions here</h3>
                            <p className="text-sm text-brand-accent/50 max-w-sm mb-8">
                                No sessions match this filter. Generate one or change your filter.
                            </p>
                            <Link
                                href={route('sessions')}
                                className="flex items-center gap-2 bg-overlay hover:bg-brand-overlay text-white px-6 py-3 rounded-xl font-medium text-sm transition-all active:scale-95 shadow-sm shadow-brand-mid/20"
                            >
                                <Plus className="h-4 w-4" /> Generate Session
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* FAB */}
            <Link
                href={route('sessions')}
                className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg shadow-brand-accent/30
                    hover:-translate-y-1 hover:shadow-brand-accent/40 hover:shadow-xl transition-all duration-200"
            >
                <Plus className="h-5 w-5" />
            </Link>
        </AuthenticatedLayout>
    );
}
