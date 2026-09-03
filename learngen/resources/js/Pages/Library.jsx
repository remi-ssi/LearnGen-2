import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
<<<<<<< HEAD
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
=======
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown, BookOpen, Clock, ChevronRight, ChevronDown, MoreVertical, Trash2, Ban, AlertTriangle } from 'lucide-react';
import { useState, useCallback, useRef, useEffect } from 'react';
import Modal from '@/Components/Modal';
import axios from 'axios';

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

function CustomSelect({ icon: Icon, label, options, value, onChange }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (ref.current && !ref.current.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div ref={ref} className="relative flex items-center gap-2 bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-4 shadow-sm h-[42px] cursor-pointer select-none" onClick={() => setOpen(!open)}>
            <Icon className="h-4 w-4 text-brand-accent flex-shrink-0" />
            <span className="text-xs text-brand-pale/40 font-semibold uppercase tracking-wider whitespace-nowrap">{label}</span>
            <div className="text-brand-pale text-sm flex items-center gap-1 font-medium">
                {value}
                <ChevronDown className={`w-3.5 h-3.5 text-brand-pale/50 transition-transform ${open ? 'rotate-180' : ''}`} />
            </div>
            {open && (
                <div className="absolute top-full right-0 mt-2 min-w-[140px] bg-[#120D1A] border border-brand-pale/10 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] z-50 overflow-hidden py-1">
                    {options.map(opt => (
                        <div key={opt} className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-brand-surface/40 transition-colors ${value === opt ? 'text-brand-accent font-bold bg-brand-surface/20' : 'text-brand-pale'}`} onClick={(e) => { e.stopPropagation(); onChange(opt); setOpen(false); }}>
                            {opt}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function CardMenu({ session, onTerminate, onDelete }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (ref.current && !ref.current.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const canTerminate = session.status !== 'Terminated';

    return (
        <div ref={ref} className="relative">
            <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(!open); }}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-brand-pale/30 hover:text-brand-pale/70 hover:bg-brand-surface/40 transition-all"
            >
                <MoreVertical className="h-4 w-4" />
            </button>
            {open && (
                <div className="absolute top-full right-0 mt-1 w-52 bg-[#120D1A] border border-brand-pale/10 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] z-50 overflow-hidden py-1">
                    {canTerminate && (
                        <button
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); setOpen(false); onTerminate(session); }}
                        >
                            <Ban className="h-3.5 w-3.5" />
                            Terminate Session
                        </button>
                    )}
                    <button
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); setOpen(false); onDelete(session); }}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Permanently Delete
                    </button>
                </div>
            )}
        </div>
    );
}

function ProgressBar({ value, text }) {
    return (
        <div className="flex items-center gap-3 w-full">
            <span className="text-sm font-bold text-brand-pale min-w-[36px]">{value}%</span>
            <div className="flex-1 h-2 rounded-full bg-brand-surface/40 overflow-hidden border border-brand-pale/5">
                <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-mid to-brand-accent transition-all duration-700 shadow-[0_0_10px_rgba(155,111,212,0.3)]"
>>>>>>> learngen-1/feat/updated-session
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );
}

<<<<<<< HEAD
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
=======
function SessionCard({ session, onTerminate, onDelete }) {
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
>>>>>>> learngen-1/feat/updated-session
                                {session.date}
                            </p>
                        </div>

<<<<<<< HEAD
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
=======
                        <div className="flex items-start gap-2">
                            <div className="flex flex-col items-start sm:items-end gap-1.5 sm:min-w-[200px]">
                                <span className="flex items-center gap-1.5 text-xs text-brand-pale/45 font-medium">
                                    <Clock className="h-3.5 w-3.5" />
                                    {session.duration}
                                </span>
                                <ProgressBar value={session.progress} text={session.progressText} />
                            </div>
                            <CardMenu session={session} onTerminate={onTerminate} onDelete={onDelete} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                        <span className={`flex items-center gap-1.5 text-xs font-semibold ${styles.statusColor}`}>
                            <span className={`w-2 h-2 rounded-full ring-4 ${styles.dotColor} ${styles.ring} ${styles.pulse}`} />
                            {session.status}
                        </span>
                        <Link href={`${session.href}?from=library`} className="flex items-center gap-1 text-xs font-semibold text-brand-accent hover:text-brand-light transition-colors">
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD

    const filtered = sessions.filter((s) => {
        if (activeTab === 'all') return true;
        if (activeTab === 'completed') return s.status === 'Completed';
        if (activeTab === 'in progress') return s.status === 'In Progress';
        if (activeTab === 'terminated') return s.status === 'Terminated';
        return true;
    });

=======
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('All Types');
    const [sortBy, setSortBy] = useState('Date');
    const [sessionToDelete, setSessionToDelete] = useState(null);
    const [sessionToTerminate, setSessionToTerminate] = useState(null);
    const [isActioning, setIsActioning] = useState(false);

    const filtered = sessions.filter((s) => {
        if (activeTab === 'completed' && s.status !== 'Completed') return false;
        if (activeTab === 'terminated' && s.status !== 'Terminated') return false;
        
        if (filterType !== 'All Types') {
            const tech = (s.technique || '').toLowerCase();
            if (filterType === 'Pomodoro' && !tech.includes('pomodoro')) return false;
            if (filterType === 'Leitner' && !tech.includes('leitner')) return false;
        }

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const titleMatch = (s.title || '').toLowerCase().includes(q);
            const techMatch = (s.technique || '').toLowerCase().includes(q);
            if (!titleMatch && !techMatch) return false;
        }
        
        return true;
    }).sort((a, b) => {
        if (sortBy === 'Date') {
            const dateA = new Date(a.created_at || a.date || 0).getTime();
            const dateB = new Date(b.created_at || b.date || 0).getTime();
            if (!isNaN(dateA) && !isNaN(dateB)) {
                return dateB - dateA;
            }
            return (b.id || 0) - (a.id || 0);
        }
        if (sortBy === 'Name') {
            return (a.title || '').localeCompare(b.title || '');
        }
        if (sortBy === 'Progress') {
            return (b.progress || 0) - (a.progress || 0);
        }
        return 0;
    });

    const handleTerminateConfirm = useCallback(async () => {
        if (!sessionToTerminate) return;
        setIsActioning(true);
        try {
            await axios.post(route('session.terminate', { session: sessionToTerminate.id }));
            setSessionToTerminate(null);
            router.reload({ only: ['sessions'] });
        } catch (err) {
            console.error('Failed to terminate session', err);
        } finally {
            setIsActioning(false);
        }
    }, [sessionToTerminate]);

    const handleDeleteConfirm = useCallback(async () => {
        if (!sessionToDelete) return;
        setIsActioning(true);
        try {
            await axios.delete(route('session.destroy', { session: sessionToDelete.id }));
            setSessionToDelete(null);
            router.reload({ only: ['sessions'] });
        } catch (err) {
            console.error('Failed to delete session', err);
        } finally {
            setIsActioning(false);
        }
    }, [sessionToDelete]);

>>>>>>> learngen-1/feat/updated-session
    return (
        <AuthenticatedLayout>
            <Head title="My Library" />

<<<<<<< HEAD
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
=======
            <div className="min-h-screen bg-brand-deep font-sans relative">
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
>>>>>>> learngen-1/feat/updated-session
                                {description}
                            </p>
                        </div>

                        <Link
                            href={route('sessions')}
<<<<<<< HEAD
                            className="flex items-center gap-2 bg-overlay hover:bg-brand-overlay text-white
                                px-5 py-2.5 rounded-xl font-medium text-sm transition-all active:scale-95 shadow-sm
                                shadow-brand-mid/20 hover:shadow-brand-overlay/30 w-full sm:w-auto justify-center"
                        >
                            <Plus className="h-4 w-4" /> Generate Session
=======
                            className="flex items-center gap-2 bg-brand-accent hover:bg-brand-light text-brand-deeper
                                px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(155,111,212,0.3)] duration-300 hover:-translate-y-0.5 w-full sm:w-auto justify-center"
                        >
                            <Plus className="h-4 w-4 stroke-[3px]" /> Generate Session
>>>>>>> learngen-1/feat/updated-session
                        </Link>
                    </div>
                </div>

<<<<<<< HEAD
                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 space-y-6">

                    {/* Search + filter row */}
                    <div className="flex flex-col sm:flex-row gap-3 fade-up delay-100">
=======
                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 space-y-6 relative z-10">

                    {/* Search + filter row */}
                    <div className="flex flex-col sm:flex-row gap-3 fade-up delay-100 relative z-30">
>>>>>>> learngen-1/feat/updated-session
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick search…"
<<<<<<< HEAD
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
=======
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-[42px] bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-4 text-sm
                                    text-brand-pale placeholder:text-brand-pale/30 focus:outline-none focus:border-brand-accent/50 focus:ring-1 focus:ring-brand-accent/25 transition-all shadow-sm"
                            />
                        </div>

                        <CustomSelect 
                            icon={Filter} 
                            label="Filter:" 
                            options={['All Types', 'Pomodoro', 'Leitner']} 
                            value={filterType} 
                            onChange={setFilterType} 
                        />

                        <CustomSelect 
                            icon={ArrowUpDown} 
                            label="Sort:" 
                            options={['Date', 'Name', 'Progress']} 
                            value={sortBy} 
                            onChange={setSortBy} 
                        />
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 border-b border-brand-pale/10 fade-up delay-100 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] relative z-20">
                        {['all', 'completed', 'terminated'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-3 text-sm font-semibold capitalize transition-all duration-300 border-b-2 -mb-px whitespace-nowrap
                                    ${activeTab === tab
                                        ? 'border-brand-accent text-brand-pale'
                                        : 'border-transparent text-brand-pale/40 hover:text-brand-pale/75'
>>>>>>> learngen-1/feat/updated-session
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
<<<<<<< HEAD
                                <SessionCard key={session.id} session={session} />
=======
                                <SessionCard key={session.id} session={session} onTerminate={setSessionToTerminate} onDelete={setSessionToDelete} />
>>>>>>> learngen-1/feat/updated-session
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-24 text-center fade-up delay-200">
<<<<<<< HEAD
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
=======
                            <div className="w-20 h-20 rounded-2xl bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center mb-6 shadow-sm text-brand-accent animate-float">
                                <BookOpen className="h-9 w-9" />
                            </div>
                            <h3 className="font-display text-2xl font-bold text-brand-pale mb-2">No completed sessions yet</h3>
                            <p className="text-sm text-brand-pale/50 max-w-sm mb-8 leading-relaxed">
                                {sessions.length === 0
                                    ? 'Finish a session to see it here. Ongoing sessions appear under \'Your Sessions\'.'
                                    : 'No sessions match this filter.'}
                            </p>
                            <Link
                                href={route('sessions')}
                                className="flex items-center gap-2 bg-brand-accent hover:bg-brand-light text-brand-deeper px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md shadow-brand-accent/20 hover:-translate-y-0.5 duration-350"
                            >
                                <Plus className="h-4 w-4 stroke-[3px]" /> Generate Session
>>>>>>> learngen-1/feat/updated-session
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* FAB */}
            <Link
                href={route('sessions')}
<<<<<<< HEAD
                className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg shadow-brand-accent/30
                    hover:-translate-y-1 hover:shadow-brand-accent/40 hover:shadow-xl transition-all duration-200"
            >
                <Plus className="h-5 w-5" />
            </Link>
=======
                className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent hover:bg-brand-light text-brand-deeper shadow-lg shadow-brand-accent/25
                    hover:-translate-y-1 hover:shadow-brand-accent/45 hover:shadow-xl transition-all duration-300 z-20"
            >
                <Plus className="h-5 w-5" />
            </Link>

            {/* Terminate Confirmation Modal */}
            <Modal show={!!sessionToTerminate} onClose={() => !isActioning && setSessionToTerminate(null)} maxWidth="sm">
                <div className="p-6 sm:p-8 text-brand-pale">
                    <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 mx-auto mb-5">
                        <Ban className="h-7 w-7 text-orange-400" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-brand-pale text-center mb-2">Terminate Session?</h3>
                    <p className="text-sm text-brand-pale/55 text-center leading-relaxed mb-1">
                        <span className="font-semibold text-brand-pale">{sessionToTerminate?.title}</span>
                    </p>
                    <p className="text-xs text-brand-pale/40 text-center leading-relaxed mb-7">
                        This will mark the session as terminated. The session data will still be kept.
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setSessionToTerminate(null)}
                            disabled={isActioning}
                            className="flex-1 px-4 py-2.5 text-sm font-semibold text-brand-pale/60 hover:text-brand-pale border border-brand-pale/10 hover:border-brand-pale/25 rounded-xl transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleTerminateConfirm}
                            disabled={isActioning}
                            className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-all shadow-lg shadow-orange-500/20 disabled:opacity-60"
                        >
                            {isActioning ? 'Terminating…' : 'Terminate'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={!!sessionToDelete} onClose={() => !isActioning && setSessionToDelete(null)} maxWidth="sm">
                <div className="p-6 sm:p-8 text-brand-pale">
                    <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 mx-auto mb-5">
                        <AlertTriangle className="h-7 w-7 text-red-400" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-brand-pale text-center mb-2">Delete Session?</h3>
                    <p className="text-sm text-brand-pale/55 text-center leading-relaxed mb-1">
                        <span className="font-semibold text-brand-pale">{sessionToDelete?.title}</span>
                    </p>
                    <p className="text-xs text-brand-pale/40 text-center leading-relaxed mb-7">
                        This will permanently remove this session and all its data. This action cannot be undone.
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setSessionToDelete(null)}
                            disabled={isActioning}
                            className="flex-1 px-4 py-2.5 text-sm font-semibold text-brand-pale/60 hover:text-brand-pale border border-brand-pale/10 hover:border-brand-pale/25 rounded-xl transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDeleteConfirm}
                            disabled={isActioning}
                            className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-all shadow-lg shadow-red-500/20 disabled:opacity-60"
                        >
                            {isActioning ? 'Deleting…' : 'Delete Permanently'}
                        </button>
                    </div>
                </div>
            </Modal>
>>>>>>> learngen-1/feat/updated-session
        </AuthenticatedLayout>
    );
}
