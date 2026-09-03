import { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';
<<<<<<< HEAD
import {HomeIcon, BookOpenIcon, ClipboardListIcon,  UserIcon, SettingsIcon, LogOutIcon, MenuIcon, XIcon, ChevronDownIcon,} from 'lucide-react';
=======
import { HomeIcon, BookOpenIcon, ClipboardListIcon, UserIcon, LogOutIcon, MenuIcon, XIcon, ChevronDownIcon } from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';
>>>>>>> learngen-1/feat/updated-session

const navItems = [
    { label: 'Home', href: route('dashboard', undefined, false), icon: HomeIcon },
    { label: 'My Library', href: route('library', undefined, false), icon: BookOpenIcon },
    { label: 'Sessions', href: route('sessions', undefined, false), icon: ClipboardListIcon },
];

<<<<<<< HEAD
const bottomItems = [
    { label: 'Settings', href: route('settings', undefined, false), icon: SettingsIcon },
];

/* ─── Logo ───────────────────────────────────────────────────────────────── */
function Logo() {
    return (
        <Link href={route('dashboard', undefined, false)} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 shadow-sm">
                <CubeLogoSmall size={16} className="text-white" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-gray-900">
                Learn<span className="text-[#5a3585]">Gen</span>
=======
/* ─── Logo ───────────────────────────────────────────────────────────────── */
function Logo() {
    return (
        <Link href={route('dashboard', undefined, false)} className="flex items-center gap-2.5 no-underline">
            <CubeLogoSmall size={24} />
            <span className="font-display text-base font-bold tracking-tight text-brand-pale">
                Learn<span className="text-brand-accent">Gen</span>
>>>>>>> learngen-1/feat/updated-session
            </span>
        </Link>
    );
}

/* ─── Desktop Navbar (lg+) ───────────────────────────────────────────────── */
function DesktopNav({ isActive }) {
    const [profileOpen, setProfileOpen] = useState(false);
<<<<<<< HEAD
=======
    const { props } = usePage();
    const user = props.auth?.user;
    const displayName = user ? `${user.first_name} ${user.last_name}`.trim() : 'Account';
>>>>>>> learngen-1/feat/updated-session

    const handleLogout = () => {
        router.post(route('logout'), {}, {
            onSuccess: () => (window.location.href = route('login', undefined, false)),
        });
    };

<<<<<<< HEAD
    // Close dropdown on outside click
=======
>>>>>>> learngen-1/feat/updated-session
    useEffect(() => {
        if (!profileOpen) return;
        const handler = () => setProfileOpen(false);
        document.addEventListener('click', handler);
        return () => document.removeEventListener('click', handler);
    }, [profileOpen]);

    return (
<<<<<<< HEAD
        <header className="hidden lg:flex fixed inset-x-0 top-0 z-40 h-[64px] items-center justify-between border-b border-gray-200 bg-white px-8">
            {/* Left: Logo */}
            <Logo />

            {/* Center: Nav links */}
            <nav className="flex items-center gap-1">
=======
        <header className="hidden lg:flex fixed inset-x-0 top-0 z-40 h-[64px] items-center justify-between border-b border-brand-pale/10 bg-brand-deep/80 px-8 backdrop-blur-xl">
            {/* Left: Logo */}
            <Logo />

            {/* Center: Nav pill group */}
            <nav className="flex items-center gap-0.5 rounded-full border border-brand-pale/[0.08] bg-brand-pale/5 p-1">
>>>>>>> learngen-1/feat/updated-session
                {navItems.map(({ label, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
<<<<<<< HEAD
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all
                            ${isActive(href)
                                ? 'bg-hover text-[#5a3585]'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                            }`}
                    >
                        <Icon className={`h-4 w-4 ${isActive(href) ? 'text-[#5a3585]' : 'text-gray-400'}`} />
=======
                        className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200
                            ${isActive(href)
                                ? 'bg-brand-mid/40 text-brand-pale border border-brand-accent/35'
                                : 'text-brand-pale/50 hover:text-brand-pale/80 hover:bg-brand-pale/5'
                            }`}
                    >
                        <Icon className={`h-4 w-4 shrink-0 ${isActive(href) ? 'text-brand-accent' : 'text-brand-pale/35'}`} />
>>>>>>> learngen-1/feat/updated-session
                        {label}
                    </Link>
                ))}
            </nav>

<<<<<<< HEAD
            {/* Right: Settings + Profile */}
            <div className="flex items-center gap-2">
                {bottomItems.map(({ label, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all
                            ${isActive(href)
                                ? 'bg-violet-50 text-violet-600'
                                : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                            }`}
                        title={label}
                    >
                        <Icon className="h-4 w-4" />
                    </Link>
                ))}

                {/* Profile dropdown */}
                <div className="relative ml-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); setProfileOpen((v) => !v); }}
                        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm transition-all hover:border-gray-300 hover:bg-gray-100"
                    >
                        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-100">
                            <UserIcon className="h-3.5 w-3.5 text-violet-600" />
                        </div>
                        <span className="max-w-[120px] truncate font-medium text-gray-700">Account</span>
                        <ChevronDownIcon className={`h-3.5 w-3.5 text-gray-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Dropdown */}
                    {profileOpen && (
                        <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg">
                            <div className="px-3 py-2 mb-1">
                                <p className="text-xs font-medium text-gray-800 truncate">Signed in</p>
                                <p className="text-xs text-gray-400 truncate">No personal details shown</p>
                            </div>
                            <div className="h-px bg-gray-100 mb-1" />
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-gray-500 transition-colors hover:bg-red-50 hover:text-red-500"
=======
            {/* Right: Theme toggle + Profile dropdown */}
            <div className="flex items-center gap-2">
                <ThemeToggle />

                <div className="relative ml-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); setProfileOpen((v) => !v); }}
                        className="flex items-center gap-2 rounded-xl border border-brand-accent/30 bg-brand-accent/15 px-3 py-1.5 text-sm transition-all duration-200 hover:bg-brand-accent/25 text-brand-pale"
                    >
                        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-mid/50 text-brand-accent">
                            <UserIcon className="h-3.5 w-3.5" />
                        </div>
                        <span className="font-medium max-w-[120px] truncate">{displayName}</span>
                        <ChevronDownIcon className={`h-3.5 w-3.5 text-brand-pale/40 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-brand-pale/15 bg-brand-deeper/95 p-1.5 shadow-xl backdrop-blur-xl animate-scale-in">
                            {/* User info header */}
                            <div className="px-3 py-3 mb-1 border-b border-brand-pale/10">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-accent/20 text-brand-accent flex-shrink-0">
                                        <UserIcon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-brand-pale truncate">{displayName}</p>
                                        <p className="text-[10px] text-brand-pale/45 truncate">{user?.email || ''}</p>
                                    </div>
                                </div>
                            </div>
                            <Link
                                href={route('profile', undefined, false)}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-brand-pale/75 transition-colors hover:bg-brand-surface/40 hover:text-brand-pale"
                            >
                                <UserIcon className="h-4 w-4 text-brand-accent" />
                                Profile Settings
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-brand-pale/60 transition-colors hover:bg-red-500/10 hover:text-red-400"
>>>>>>> learngen-1/feat/updated-session
                            >
                                <LogOutIcon className="h-4 w-4" />
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

/* ─── Mobile / Tablet Topbar + Drawer (< lg) ─────────────────────────────── */
function MobileNav({ isActive }) {
    const [open, setOpen] = useState(false);
<<<<<<< HEAD
    const { url } = usePage().props;
    const page = usePage();
=======
    const page = usePage();
    const user = page.props.auth?.user;
    const displayName = user ? `${user.first_name} ${user.last_name}`.trim() : 'My Profile';
>>>>>>> learngen-1/feat/updated-session

    const handleLogout = () => {
        router.post(route('logout'), {}, {
            onSuccess: () => (window.location.href = route('login', undefined, false)),
        });
    };

    useEffect(() => { setOpen(false); }, [page.url]);
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    return (
        <>
            {/* Topbar */}
<<<<<<< HEAD
            <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between border-b border-gray-200 bg-white px-4">
                <Logo />
                <button
                    onClick={() => setOpen((v) => !v)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                    aria-label="Toggle menu"
                >
                    {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
                </button>
=======
            <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between border-b border-brand-pale/10 bg-brand-deep px-4">
                <Logo />
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <button
                        onClick={() => setOpen((v) => !v)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-pale/80 hover:bg-brand-surface/20 transition-colors"
                        aria-label="Toggle menu"
                    >
                        {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
                    </button>
                </div>
>>>>>>> learngen-1/feat/updated-session
            </header>

            {/* Backdrop */}
            <div
                onClick={() => setOpen(false)}
<<<<<<< HEAD
                className={`lg:hidden fixed inset-0 z-30 bg-black/20 backdrop-blur-sm transition-opacity duration-300
=======
                className={`lg:hidden fixed inset-0 z-30 bg-brand-deep/60 backdrop-blur-sm transition-opacity duration-300
>>>>>>> learngen-1/feat/updated-session
                    ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            />

            {/* Drawer */}
<<<<<<< HEAD
            <div className={`lg:hidden fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white border-r border-gray-200
=======
            <div className={`lg:hidden fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-deeper border-r border-brand-pale/10
>>>>>>> learngen-1/feat/updated-session
                transform transition-transform duration-300 ease-in-out
                ${open ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {/* Drawer header */}
<<<<<<< HEAD
                <div className="flex h-[60px] flex-shrink-0 items-center justify-between border-b border-gray-100 px-5">
                    <Logo />
                    <button
                        onClick={() => setOpen(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"
=======
                <div className="flex h-[60px] flex-shrink-0 items-center justify-between border-b border-brand-pale/10 px-5">
                    <Logo />
                    <button
                        onClick={() => setOpen(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-pale/65 hover:bg-brand-surface/20 transition-colors"
>>>>>>> learngen-1/feat/updated-session
                    >
                        <XIcon className="h-4 w-4" />
                    </button>
                </div>

                {/* Main nav */}
                <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-4 py-6">
<<<<<<< HEAD
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-gray-400">Menu</p>
=======
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-brand-pale/40">Menu</p>
>>>>>>> learngen-1/feat/updated-session
                    {navItems.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={label}
                            href={href}
                            onClick={() => setOpen(false)}
<<<<<<< HEAD
                            className={`group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all
                                ${isActive(href)
                                    ? 'bg-violet-50 text-violet-700'
                                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                                }`}
                        >
                            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors
                                ${isActive(href) ? 'bg-violet-100' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                                <Icon className={`h-4 w-4 ${isActive(href) ? 'text-violet-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                            </div>
                            <span className="font-medium">{label}</span>
                            {isActive(href) && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-500" />}
=======
                            className={`group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all duration-200
                                ${isActive(href)
                                    ? 'bg-brand-surface/40 text-brand-pale'
                                    : 'text-brand-pale/60 hover:bg-brand-surface/15 hover:text-brand-pale'
                                }`}
                        >
                            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors
                                ${isActive(href) ? 'bg-brand-accent/20 text-brand-accent' : 'bg-brand-surface/30 text-brand-pale/40 group-hover:bg-brand-surface/50 group-hover:text-brand-pale'}`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <span className="font-medium">{label}</span>
                            {isActive(href) && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-accent animate-pulse-glow" />}
>>>>>>> learngen-1/feat/updated-session
                        </Link>
                    ))}
                </nav>

<<<<<<< HEAD
                <div className="mx-4 h-px bg-gray-100" />

                {/* Bottom nav */}
                <nav className="flex flex-col gap-0.5 px-4 py-6">
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-gray-400">Account</p>
                    {bottomItems.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={label}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all
                                ${isActive(href)
                                    ? 'bg-violet-50 text-violet-700'
                                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                                }`}
                        >
                            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg
                                ${isActive(href) ? 'bg-violet-100' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                                <Icon className={`h-4 w-4 ${isActive(href) ? 'text-violet-600' : 'text-gray-400'}`} />
                            </div>
                            <span className="font-medium">{label}</span>
                        </Link>
                    ))}

                    {/* Profile card */}
                    <div className="mt-1 px-4 py-3">
                        <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 border border-gray-200">
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-violet-100">
                                <UserIcon className="h-4 w-4 text-violet-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-medium text-gray-800 text-sm truncate">Signed in</div>
                                <div className="text-xs text-gray-400 truncate">No personal details shown</div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all"
                                title="Logout"
                            >
                                <LogOutIcon className="h-4 w-4" />
=======
                <div className="mx-4 h-px bg-brand-pale/10" />

                {/* Bottom / Account nav */}
                <nav className="flex flex-col gap-0.5 px-4 py-6">
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-brand-pale/40">Account</p>

                    {/* Profile card */}
                    <div className="px-4 py-3">
                        <Link
                            href={route('profile', undefined, false)}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl bg-brand-surface/25 p-3 border border-brand-pale/10 hover:border-brand-accent/30 hover:bg-brand-surface/45 transition-all duration-300"
                        >
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-brand-mid/50 text-brand-accent">
                                <UserIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-semibold text-brand-pale text-xs truncate">{displayName}</div>
                                <div className="text-[10px] text-brand-pale/40 truncate">{user?.email || 'Account settings'}</div>
                            </div>
                        </Link>
                        <div className="mt-3 flex justify-end">
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs text-brand-pale/60 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300"
                            >
                                <LogOutIcon className="h-3.5 w-3.5" />
                                Sign out
>>>>>>> learngen-1/feat/updated-session
                            </button>
                        </div>
                    </div>
                </nav>
            </div>
        </>
    );
}

/* ─── Layout ─────────────────────────────────────────────────────────────── */
export default function AuthenticatedLayout({ children }) {
    const { url } = usePage();
    const isActive = (href) => url.startsWith(href);

    return (
<<<<<<< HEAD
        <div className="min-h-screen bg-gray-50 text-gray-900">
            {/* Top navbar — desktop only */}
            <DesktopNav isActive={isActive} />

            {/* Burger + drawer — mobile/tablet only */}
            <MobileNav isActive={isActive} />

            {/* Page content — offset for navbar height on desktop, topbar on mobile */}
=======
        <div className="min-h-screen bg-brand-deep text-brand-pale">
            <DesktopNav isActive={isActive} />
            <MobileNav isActive={isActive} />
>>>>>>> learngen-1/feat/updated-session
            <main className="pt-[60px] lg:pt-[64px] min-h-screen">
                {children}
            </main>
        </div>
    );
<<<<<<< HEAD
}
=======
}
>>>>>>> learngen-1/feat/updated-session
