import { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';
import { HomeIcon, BookOpenIcon, ClipboardListIcon, UserIcon, SettingsIcon, LogOutIcon, MenuIcon, XIcon, ChevronDownIcon } from 'lucide-react';

const navItems = [
    { label: 'Home', href: route('dashboard', undefined, false), icon: HomeIcon },
    { label: 'My Library', href: route('library', undefined, false), icon: BookOpenIcon },
    { label: 'Sessions', href: route('sessions', undefined, false), icon: ClipboardListIcon },
];

const bottomItems = [
    { label: 'Settings', href: route('settings', undefined, false), icon: SettingsIcon },
];

/* ─── Logo ───────────────────────────────────────────────────────────────── */
function Logo() {
    return (
        <Link href={route('dashboard', undefined, false)} className="flex items-center gap-2.5 no-underline">
            <CubeLogoSmall size={24} />
            <span className="font-display text-base font-bold tracking-tight text-brand-pale">
                Learn<span className="text-brand-accent">Gen</span>
            </span>
        </Link>
    );
}

/* ─── Desktop Navbar (lg+) ───────────────────────────────────────────────── */
function DesktopNav({ isActive }) {
    const [profileOpen, setProfileOpen] = useState(false);

    const handleLogout = () => {
        router.post(route('logout'), {}, {
            onSuccess: () => (window.location.href = route('login', undefined, false)),
        });
    };

    // Close dropdown on outside click
    useEffect(() => {
        if (!profileOpen) return;
        const handler = () => setProfileOpen(false);
        document.addEventListener('click', handler);
        return () => document.removeEventListener('click', handler);
    }, [profileOpen]);

    return (
        <header className="hidden lg:flex fixed inset-x-0 top-0 z-40 h-[64px] items-center justify-between border-b border-brand-pale/10 bg-brand-deep/80 px-8 backdrop-blur-xl">
            {/* Left: Logo */}
            <Logo />

            {/* Center: Nav links */}
            <nav className="flex items-center gap-1.5">
                {navItems.map(({ label, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className={`flex items-center gap-2 rounded-full px-4.5 py-2 text-sm font-medium transition-all duration-300
                            ${isActive(href)
                                ? 'bg-brand-mid/50 text-brand-pale border border-brand-accent/30 shadow-[0_0_15px_rgba(155,111,212,0.15)]'
                                : 'text-brand-pale/60 hover:bg-brand-surface/20 hover:text-brand-pale'
                            }`}
                    >
                        <Icon className={`h-4 w-4 ${isActive(href) ? 'text-brand-accent' : 'text-brand-pale/40'}`} />
                        {label}
                    </Link>
                ))}
            </nav>

            {/* Right: Settings + Profile */}
            <div className="flex items-center gap-2">
                {bottomItems.map(({ label, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300
                            ${isActive(href)
                                ? 'bg-brand-mid/50 text-brand-pale border border-brand-accent/30'
                                : 'text-brand-pale/50 hover:bg-brand-surface/20 hover:text-brand-pale'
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
                        className="flex items-center gap-2 rounded-xl border border-brand-pale/10 bg-brand-surface/30 px-3 py-1.5 text-sm transition-all duration-300 hover:border-brand-accent/30 hover:bg-brand-surface/50 text-brand-pale"
                    >
                        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-mid/50 text-brand-accent">
                            <UserIcon className="h-3.5 w-3.5" />
                        </div>
                        <span className="max-w-[120px] truncate font-medium">Account</span>
                        <ChevronDownIcon className={`h-3.5 w-3.5 text-brand-pale/40 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Dropdown */}
                    {profileOpen && (
                        <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-brand-pale/15 bg-brand-deeper/95 p-1.5 shadow-xl backdrop-blur-xl animate-scale-in">
                            <div className="px-3 py-2 mb-1">
                                <p className="text-xs font-semibold text-brand-pale truncate">Signed in</p>
                                <p className="text-[10px] text-brand-pale/40 truncate">No personal details shown</p>
                            </div>
                            <div className="h-px bg-brand-pale/10 mb-1" />
                            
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
    const page = usePage();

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
            <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between border-b border-brand-pale/10 bg-brand-deep px-4">
                <Logo />
                <button
                    onClick={() => setOpen((v) => !v)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-pale/80 hover:bg-brand-surface/20 transition-colors"
                    aria-label="Toggle menu"
                >
                    {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
                </button>
            </header>

            {/* Backdrop */}
            <div
                onClick={() => setOpen(false)}
                className={`lg:hidden fixed inset-0 z-30 bg-brand-deep/60 backdrop-blur-sm transition-opacity duration-300
                    ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            />

            {/* Drawer */}
            <div className={`lg:hidden fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-deeper border-r border-brand-pale/10
                transform transition-transform duration-300 ease-in-out
                ${open ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {/* Drawer header */}
                <div className="flex h-[60px] flex-shrink-0 items-center justify-between border-b border-brand-pale/10 px-5">
                    <Logo />
                    <button
                        onClick={() => setOpen(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-pale/65 hover:bg-brand-surface/20 transition-colors"
                    >
                        <XIcon className="h-4 w-4" />
                    </button>
                </div>

                {/* Main nav */}
                <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-4 py-6">
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-brand-pale/40">Menu</p>
                    {navItems.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={label}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all duration-350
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
                        </Link>
                    ))}
                </nav>

                <div className="mx-4 h-px bg-brand-pale/10" />

                {/* Bottom nav */}
                <nav className="flex flex-col gap-0.5 px-4 py-6">
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-brand-pale/40">Account</p>
                    {bottomItems.map(({ label, href, icon: Icon }) => (
                        <Link
                            key={label}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all duration-350
                                ${isActive(href)
                                    ? 'bg-brand-surface/40 text-brand-pale'
                                    : 'text-brand-pale/60 hover:bg-brand-surface/15 hover:text-brand-pale'
                                }`}
                        >
                            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg
                                ${isActive(href) ? 'bg-brand-accent/20 text-brand-accent' : 'bg-brand-surface/30 text-brand-pale/40 group-hover:bg-brand-surface/50 group-hover:text-brand-pale'}`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <span className="font-medium">{label}</span>
                        </Link>
                    ))}

                    {/* Profile card */}
                    <div className="mt-1 px-4 py-3">
                        <Link
                            href={route('profile', undefined, false)}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl bg-brand-surface/25 p-3 border border-brand-pale/10 hover:border-brand-accent/30 hover:bg-brand-surface/45 transition-all duration-300"
                        >
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-brand-mid/50 text-brand-accent">
                                <UserIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-semibold text-brand-pale text-xs truncate">My Profile</div>
                                <div className="text-[10px] text-brand-pale/40 truncate">Account settings</div>
                            </div>
                        </Link>
                        <div className="mt-3 flex justify-end">
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs text-brand-pale/60 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300"
                            >
                                <LogOutIcon className="h-3.5 w-3.5" />
                                Sign out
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
        <div className="min-h-screen bg-brand-deep text-brand-pale">
            {/* Top navbar — desktop only */}
            <DesktopNav isActive={isActive} />

            {/* Burger + drawer — mobile/tablet only */}
            <MobileNav isActive={isActive} />

            {/* Page content — offset for navbar height on desktop, topbar on mobile */}
            <main className="pt-[60px] lg:pt-[64px] min-h-screen">
                {children}
            </main>
        </div>
    );
}
