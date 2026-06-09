import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import {
    ClockIcon, ZapIcon, BookOpenIcon, PlusIcon,
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, Cell, CartesianGrid,
} from 'recharts';

/* ── Data ────────────────────────────────────────────────────────────────── */
const weekData = [
    { day: '9 Mar',  planned: 4.5, actual: 3.2 },
    { day: '10 Mar', planned: 3.0, actual: 2.1 },
    { day: '11 Mar', planned: 6.5, actual: 7.2 },
    { day: '12 Mar', planned: 4.0, actual: 3.8 },
    { day: '13 Mar', planned: 8.5, actual: 9.1 },
    { day: '14 Mar', planned: 3.5, actual: 2.8 },
    { day: '15 Mar', planned: 2.0, actual: 1.5 },
];

const recentSessions = [
    { subject: 'Mathematics',    technique: 'Pomodoro',    duration: '1h 20m', date: '15 Mar' },
    { subject: 'World History',  technique: 'Deep Work',   duration: '45m',    date: '14 Mar' },
    { subject: 'Physics',        technique: 'Pomodoro',    duration: '2h 05m', date: '13 Mar' },
    { subject: 'English Lit.',   technique: 'Flow State',  duration: '1h 10m', date: '12 Mar' },
];

/* ── Tooltip ─────────────────────────────────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl px-3.5 py-3 text-xs shadow-xl bg-brand-deeper/95 border border-brand-pale/15 backdrop-blur-xl">
            <p className="font-semibold text-brand-pale mb-1.5">{label}</p>
            {payload.map((p) => (
                <p key={p.name} className="flex justify-between gap-4 text-brand-light">
                    <span className="text-brand-pale/50">{p.name === 'actual' ? 'Actual' : 'Planned'}</span>
                    <span className="font-semibold text-brand-accent">{p.value}h</span>
                </p>
            ))}
        </div>
    );
}

/* ── Tab ─────────────────────────────────────────────────────────────────── */
function Tab({ label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-300
                ${active
                    ? 'bg-brand-accent text-brand-deeper shadow-[0_0_12px_rgba(155,111,212,0.3)]'
                    : 'text-brand-pale/60 hover:text-brand-pale hover:bg-brand-surface/25'
                }`}
        >
            {label}
        </button>
    );
}

/* ── Stat Card ───────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, delayClass = "" }) {
    return (
        <div className={`relative overflow-hidden glass-card p-6 shadow-md hover:-translate-y-1 hover:shadow-brand-accent/10 hover:border-brand-accent/30 transition-all duration-300 fade-up ${delayClass}`}>
            {/* Glow blob */}
            <div className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full
                bg-brand-accent/5 blur-2xl group-hover:bg-brand-accent/10 transition-colors" />
            
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-surface/30 border border-brand-pale/10 text-brand-accent">
                <Icon className="h-5 w-5" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-pale/40">{label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-brand-pale font-display">{value}</p>
            <p className="mt-0.5 text-xs text-brand-pale/55">{sub}</p>
        </div>
    );
}

/* ── Session row ─────────────────────────────────────────────────────────── */
function SessionRow({ subject, technique, duration, date, last }) {
    return (
        <div className={`flex items-center justify-between py-3.5 px-3 -mx-3 rounded-xl border-l-[3px] border-transparent hover:border-brand-accent hover:bg-brand-surface/20 transition-all duration-200 ${!last ? 'border-b border-brand-pale/5' : ''}`}>
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center flex-shrink-0 text-brand-accent">
                    <BookOpenIcon className="h-4 w-4" />
                </div>
                <div>
                    <p className="text-sm font-medium text-brand-pale">{subject}</p>
                    <p className="text-xs text-brand-pale/45">{technique}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-sm font-semibold text-brand-light">{duration}</p>
                <p className="text-xs text-brand-pale/35">{date}</p>
            </div>
        </div>
    );
}

/* ── Dashboard ───────────────────────────────────────────────────────────── */
export default function Dashboard() {
    const [chartTab, setChartTab] = useState('time');

    return (
        <>
            <Head title="Dashboard" />
            <AuthenticatedLayout>

                {/* Page bg */}
                <div className="min-h-screen bg-brand-deep relative overflow-hidden">
                    <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                    {/* ── Sticky top bar ── */}
                    <div className="sticky top-0 z-10 bg-brand-deep/70 backdrop-blur-md border-b border-brand-pale/10 px-8 py-4">
                        <div className="flex items-center justify-between max-w-screen-xl mx-auto w-full">
                            <div className="fade-up">
                                <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">Overview</p>
                                <h1 className="text-3xl sm:text-4xl font-bold text-brand-pale mt-1 font-display">
                                    Welcome back!
                                </h1>
                                <p className="mt-1.5 text-xs sm:text-sm text-brand-pale/60">
                                    Here's a snapshot of your learning this week.
                                </p>
                            </div>
                            
                            <div className="hidden md:block text-right fade-up delay-100">
                                <p className="text-[10px] uppercase tracking-widest text-brand-pale/40 font-bold">Week of</p>
                                <p className="font-display text-lg font-bold text-brand-accent mt-0.5">9 – 15 Mar</p>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-screen-xl mx-auto px-8 py-8 space-y-8 relative z-10">

                        {/* ── Main grid: chart + sidebar ── */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                            {/* Chart — 2/3 width */}
                            <div className="xl:col-span-2 glass-card p-6 shadow-md fade-up delay-200">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-base font-bold text-brand-pale font-display">Studying Progress</h2>
                                        <p className="text-xs text-brand-pale/45 mt-0.5">Planned vs actual hours per day</p>
                                    </div>
                                    <div className="flex items-center gap-1 bg-brand-deeper/50 rounded-xl p-1 border border-brand-pale/10">
                                        <Tab label="Time"     active={chartTab === 'time'}     onClick={() => setChartTab('time')} />
                                        <Tab label="Activity" active={chartTab === 'activity'} onClick={() => setChartTab('activity')} />
                                    </div>
                                </div>

                                {/* Legend */}
                                <div className="flex items-center gap-5 mb-6">
                                    <span className="flex items-center gap-2 text-xs text-brand-pale/60">
                                        <span className="h-2.5 w-2.5 rounded-sm inline-block bg-brand-accent" />
                                        Actual
                                    </span>
                                    <span className="flex items-center gap-2 text-xs text-brand-pale/60">
                                        <span className="h-2.5 w-2.5 rounded-sm inline-block bg-brand-mid" />
                                        Planned
                                    </span>
                                </div>

                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart data={weekData} barCategoryGap="30%" barGap={4}>
                                        <CartesianGrid vertical={false} stroke="rgba(224,200,255,0.06)" strokeDasharray="4 4" />
                                        <XAxis
                                            dataKey="day"
                                            tick={{ fontSize: 10, fill: '#E0C8FF', opacity: 0.5 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            tickFormatter={(v) => `${v}h`}
                                            tick={{ fontSize: 10, fill: '#E0C8FF', opacity: 0.5 }}
                                            axisLine={false}
                                            tickLine={false}
                                            width={32}
                                            domain={[0, 10]}
                                            ticks={[0, 2, 4, 6, 8, 10]}
                                        />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(155,111,212,0.04)', radius: 6 }} />
                                        <Bar dataKey="planned" radius={[4, 4, 0, 0]} fill="rgba(224,200,255,0.15)" name="planned" />
                                        <Bar dataKey="actual"  radius={[4, 4, 0, 0]} fill="#9B6FD4" name="actual">
                                            {weekData.map((_, i) => (
                                                <Cell key={i} fill="#9B6FD4" />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Right sidebar: stats */}
                            <div className="flex flex-col gap-5">
                                <StatCard icon={ClockIcon}  label="Time Spent"    value="32h 19m" sub="This week" delayClass="delay-100" />
                                <StatCard icon={ZapIcon}    label="Top Technique" value="Pomodoro" sub="Most used" delayClass="delay-200" />
                            </div>
                        </div>

                        {/* ── Recent sessions ── */}
                        <div className="glass-card p-6 shadow-md fade-up delay-300">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-base font-bold text-brand-pale font-display">Recent Sessions</h2>
                                <Link href={route('history')} className="text-xs text-brand-accent hover:text-brand-light transition-colors font-semibold">
                                    View all →
                                </Link>
                            </div>
                            <div className="space-y-1">
                                {recentSessions.map((s, i) => (
                                    <SessionRow key={i} {...s} last={i === recentSessions.length - 1} />
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* ── FAB ── */}
                <Link href={route('sessions')} className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full
                    bg-brand-accent hover:bg-brand-light text-brand-deeper shadow-lg shadow-brand-accent/20 hover:shadow-brand-accent/40
                    hover:-translate-y-1 hover:shadow-xl transition-all duration-300 ease-out z-20">
                    <PlusIcon className="h-5 w-5" />
                </Link>

            </AuthenticatedLayout>
        </>
    );
}
