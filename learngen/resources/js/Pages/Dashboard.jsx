import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import {
    ClockIcon, ZapIcon, SearchIcon, PlusIcon,
    BookOpenIcon, TargetIcon, FlameIcon, TrendingUpIcon,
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
        <div className="rounded-xl px-3 py-2.5 text-xs shadow-xl bg-white border border-brand-pale/40">
            <p className="font-semibold text-brand-mid mb-1.5">{label}</p>
            {payload.map((p) => (
                <p key={p.name} className="flex justify-between gap-4 text-brand-accent">
                    <span className="text-brand-mid/60">{p.name === 'actual' ? 'Actual' : 'Planned'}</span>
                    <span className="font-semibold">{p.value}h</span>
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
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                ${active
                    ? 'bg-brand-accent text-white shadow-sm'
                    : 'text-brand-accent/60 hover:text-brand-accent'
                }`}
        >
            {label}
        </button>
    );
}

/* ── Stat Card ───────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub }) {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-white border border-brand-pale/50 p-5
            shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-200">
            {/* Glow blob */}
            <div className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full
                bg-brand-pale/30 blur-2xl" />
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-pale/40">
                <Icon className="h-5 w-5 text-brand-accent" />
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-accent/60">{label}</p>
            <p className="mt-1 text-xl font-bold tracking-tight text-brand-mid font-family font-family">{value}</p>
            <p className="mt-0.5 text-xs text-brand-accent/50">{sub}</p>
        </div>
    );
}

/* ── Session row ─────────────────────────────────────────────────────────── */
function SessionRow({ subject, technique, duration, date, last }) {
    return (
        <div className={`flex items-center justify-between py-3 ${!last ? 'border-b border-brand-pale/30' : ''}`}>
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-brand-pale/40 flex items-center justify-center flex-shrink-0">
                    <BookOpenIcon className="h-4 w-4 text-brand-accent" />
                </div>
                <div>
                    <p className="text-sm font-medium text-brand-mid">{subject}</p>
                    <p className="text-xs text-brand-accent/50">{technique}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-sm font-semibold text-brand-accent">{duration}</p>
                <p className="text-xs text-brand-accent/40">{date}</p>
            </div>
        </div>
    );
}

/* ── Dashboard ───────────────────────────────────────────────────────────── */
export default function Dashboard() {
    const [chartTab, setChartTab] = useState('time');
    const [search, setSearch] = useState('');

    return (
        <>
            <Head title="Dashboard" />
            <AuthenticatedLayout>

                {/* Page bg */}
                <div className="min-h-screen bg-[#f8f4ff]">

                    {/* ── Sticky top bar ── */}
                    <div className="sticky top-0 z-10 bg-[#f8f4ff]/80 backdrop-blur-md border-b border-brand-pale/40 px-8 py-3">
                        <div className="flex items-center gap-4 max-w-screen-xl mx-auto">
                            <div className="flex items-end justify-between fade-up">
                            <div>
                                <p className="section-label">Overview</p>
                                <h1 className="text-4xl font-semibold text-brand-mid mt-1 text-[#5a3585] font-family">
                                    Welcome back!
                                </h1>
                                <p className="mt-1.5 text-sm text-brand-accent/60">
                                    Here's a snapshot of your learning this week.
                                </p>
                            </div>  
                        </div>
                        </div>
                    </div>

                    <div className="max-w-screen-xl mx-auto px-8 py-8 space-y-8">

                        {/* ── Greeting ── */}
                        

                        <div className="hidden md:block text-right fade-up delay-100">
                                <p className="text-[10px] uppercase tracking-widest text-brand-accent/40 font-semibold">Week of</p>
                                <p className="font-family text-xl font-semibold text-brand-accent mt-0.5">9 – 15 Mar</p>
                        </div>

                        {/* ── Main grid: chart + sidebar ── */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 fade-up delay-200">

                            {/* Chart — 2/3 width */}
                            <div className="xl:col-span-2 bg-white rounded-2xl border border-brand-pale/50 shadow-sm p-6">
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <h2 className="text-base font-semibold text-brand-mid">Studying Progress</h2>
                                        <p className="text-xs text-brand-accent/50 mt-0.5">Planned vs actual hours per day</p>
                                    </div>
                                    <div className="flex items-center gap-1 bg-brand-pale/20 rounded-xl p-1 border border-brand-pale/30">
                                        <Tab label="Time"     active={chartTab === 'time'}     onClick={() => setChartTab('time')} />
                                        <Tab label="Activity" active={chartTab === 'activity'} onClick={() => setChartTab('activity')} />
                                    </div>
                                </div>

                                {/* Legend */}
                                <div className="flex items-center gap-5 mb-4">
                                    <span className="flex items-center gap-2 text-xs text-brand-accent/60">
                                        <span className="h-2.5 w-2.5 rounded-sm inline-block bg-brand-accent" />
                                        Actual
                                    </span>
                                    <span className="flex items-center gap-2 text-xs text-brand-accent/60">
                                        <span className="h-2.5 w-2.5 rounded-sm inline-block bg-brand-pale" />
                                        Planned
                                    </span>
                                </div>

                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart data={weekData} barCategoryGap="30%" barGap={4}>
                                        <CartesianGrid vertical={false} stroke="#ede9f8" strokeDasharray="4 4" />
                                        <XAxis
                                            dataKey="day"
                                            tick={{ fontSize: 11, fill: '#9B6FD4', opacity: 0.55 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            tickFormatter={(v) => `${v}h`}
                                            tick={{ fontSize: 11, fill: '#9B6FD4', opacity: 0.55 }}
                                            axisLine={false}
                                            tickLine={false}
                                            width={32}
                                            domain={[0, 10]}
                                            ticks={[0, 2, 4, 6, 8, 10]}
                                        />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(155,111,212,0.05)', radius: 6 }} />
                                        <Bar dataKey="planned" radius={[4, 4, 0, 0]} fill="#5a3585" name="planned" />
                                        <Bar dataKey="actual"  radius={[4, 4, 0, 0]} fill="#432866" name="actual">
                                            {weekData.map((_, i) => (
                                                <Cell key={i} fill="#9B6FD4" />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Right sidebar: streak + technique */}
                            <div className="flex flex-col gap-5">
                                <StatCard icon={ClockIcon}  label="Time Spent"    value="32h 19m" sub="This week" />
                                <StatCard icon={ZapIcon}    label="Top Technique" value="Pomodoro" sub="Most used" />
                                

                                
                            </div>
                        </div>

                        {/* ── Recent sessions ── */}
                        <div className="bg-white rounded-2xl border border-brand-pale/50 shadow-sm p-6 fade-up delay-300">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-semibold text-brand-mid">Recent Sessions</h2>
                                <Link href={route('history')} className="text-xs text-brand-accent/60 hover:text-brand-accent transition-colors font-medium">
                                    View all →
                                </Link>
                            </div>
                            <div>
                                {recentSessions.map((s, i) => (
                                    <SessionRow key={i} {...s} last={i === recentSessions.length - 1} />
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* ── FAB ── */}
                <Link href={route('sessions')} className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full
                    bg-brand-accent text-white shadow-lg shadow-brand-accent/30
                    hover:-translate-y-1 hover:shadow-brand-accent/40 hover:shadow-xl transition-all duration-200">
                    <PlusIcon className="h-5 w-5" />
                </Link>

            </AuthenticatedLayout>
        </>
    );
}
