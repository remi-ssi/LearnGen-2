import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown, BookOpen, Clock, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const statusStyles = {
    'In Progress': {
        statusColor: 'text-yellow-400',
        dotColor: 'bg-yellow-400',
        ring: 'ring-yellow-400/25',
        pulse: 'animate-pulse-glow',
    },
    Completed: {
        statusColor: 'text-green-400',
        dotColor: 'bg-green-400',
        ring: 'ring-green-400/25',
        pulse: '',
    },
    Terminated: {
        statusColor: 'text-red-400',
        dotColor: 'bg-red-400',
        ring: 'ring-red-400/25',
        pulse: '',
    },
};

function ProgressBar({ value }) {
    return (
        <div className="flex items-center gap-3 w-full">
            <span className="text-sm font-bold text-brand-pale min-w-[36px]">{value}%</span>
            <div className="flex-1 h-2 rounded-full bg-brand-surface/40 overflow-hidden border border-brand-pale/5">
                <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-mid to-brand-accent transition-all duration-700 shadow-[0_0_10px_rgba(155,111,212,0.3)]"
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );
}

function SessionCard({ session }) {
    const styles = statusStyles[session.status] ?? statusStyles['In Progress'];

    return (
        <div className="glass-card px-6 py-5 shadow-md hover:border-brand-accent/35 hover:bg-brand-surface/25 transition-all duration-300 group">
            <div className="flex items-start gap-4">
                <div className="w-11 h-12 rounded-xl bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center flex-shrink-0 transition-colors duration-250 group-hover:border-brand-accent/30 text-brand-accent">
                    <BookOpen className="h-5 w-5" />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div>
                            <h3 className="font-display font-semibold text-brand-pale text-base leading-tight">
                                {session.title}
                            </h3>
                            <p className="text-xs text-brand-light mt-0.5 font-medium">
                                {session.technique}
                            </p>
                            <p className="text-xs text-brand-pale/35 mt-1 font-medium">
                                {session.date}
                            </p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-1.5 sm:min-w-[220px]">
                            <span className="flex items-center gap-1.5 text-xs text-brand-pale/45 font-medium">
                                <Clock className="h-3.5 w-3.5" />
                                {session.duration}
                            </span>
                            <ProgressBar value={session.progress} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                        <span className={`flex items-center gap-1.5 text-xs font-semibold ${styles.statusColor}`}>
                            <span className={`w-2 h-2 rounded-full ring-4 ${styles.dotColor} ${styles.ring} ${styles.pulse}`} />
                            {session.status}
                        </span>
                        <Link href={session.href} className="flex items-center gap-1 text-xs font-semibold text-brand-accent hover:text-brand-light transition-colors">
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

            <div className="min-h-screen bg-brand-deep font-sans relative overflow-hidden">
                <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                {/* Sticky header */}
                <div className="sticky top-0 z-10 bg-brand-deep/70 backdrop-blur-md border-b border-brand-pale/10 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="fade-up">
                            <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">{title === 'Session History' ? 'History' : 'Library'}</p>
                            <h1 className="font-display text-3xl font-bold text-brand-pale mt-0.5">
                                {title}
                            </h1>
                            <p className="mt-1 text-xs sm:text-sm text-brand-pale/60">
                                {description}
                            </p>
                        </div>

                        <Link
                            href={route('sessions')}
                            className="flex items-center gap-2 bg-brand-accent hover:bg-brand-light text-brand-deeper
                                px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(155,111,212,0.3)] duration-300 hover:-translate-y-0.5 w-full sm:w-auto justify-center"
                        >
                            <Plus className="h-4 w-4 stroke-[3px]" /> Generate Session
                        </Link>
                    </div>
                </div>

                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 space-y-6 relative z-10">

                    {/* Search + filter row */}
                    <div className="flex flex-col sm:flex-row gap-3 fade-up delay-100">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick search…"
                                className="w-full h-[42px] bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-4 text-sm
                                    text-brand-pale placeholder:text-brand-pale/30 focus:outline-none focus:border-brand-accent/50 focus:ring-1 focus:ring-brand-accent/25 transition-all shadow-sm"
                            />
                        </div>

                        <div className="flex items-center gap-2 bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-4 shadow-sm h-[42px]">
                            <Filter className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-pale/40 font-semibold uppercase tracking-wider whitespace-nowrap">Filter by:</span>
                            <select className="bg-transparent text-brand-pale text-sm focus:outline-none cursor-pointer appearance-none border-none h-full pr-4">
                                <option className="bg-brand-deeper">Type</option>
                                <option className="bg-brand-deeper">Subject</option>
                                <option className="bg-brand-deeper">Status</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2 bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-4 shadow-sm h-[42px]">
                            <ArrowUpDown className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-pale/40 font-semibold uppercase tracking-wider whitespace-nowrap">Sort by:</span>
                            <select className="bg-transparent text-brand-pale text-sm focus:outline-none cursor-pointer appearance-none border-none h-full pr-4">
                                <option className="bg-brand-deeper">Date</option>
                                <option className="bg-brand-deeper">Name</option>
                                <option className="bg-brand-deeper">Progress</option>
                            </select>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 border-b border-brand-pale/10 fade-up delay-100 overflow-x-auto">
                        {['all', 'in progress', 'completed', 'terminated'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-3 text-sm font-semibold capitalize transition-all duration-300 border-b-2 -mb-px whitespace-nowrap
                                    ${activeTab === tab
                                        ? 'border-brand-accent text-brand-pale'
                                        : 'border-transparent text-brand-pale/40 hover:text-brand-pale/75'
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
                            <div className="w-20 h-20 rounded-2xl bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center mb-6 shadow-sm text-brand-accent animate-float">
                                <span className="text-4xl">📚</span>
                            </div>
                            <h3 className="font-display text-2xl font-bold text-brand-pale mb-2">No sessions here</h3>
                            <p className="text-sm text-brand-pale/50 max-w-sm mb-8 leading-relaxed">
                                No sessions match this filter. Generate one or change your filter.
                            </p>
                            <Link
                                href={route('sessions')}
                                className="flex items-center gap-2 bg-brand-accent hover:bg-brand-light text-brand-deeper px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md shadow-brand-accent/20 hover:-translate-y-0.5 duration-350"
                            >
                                <Plus className="h-4 w-4 stroke-[3px]" /> Generate Session
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* FAB */}
            <Link
                href={route('sessions')}
                className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent hover:bg-brand-light text-brand-deeper shadow-lg shadow-brand-accent/25
                    hover:-translate-y-1 hover:shadow-brand-accent/45 hover:shadow-xl transition-all duration-300 z-20"
            >
                <Plus className="h-5 w-5" />
            </Link>
        </AuthenticatedLayout>
    );
}
