import { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';
import {HomeIcon, BookOpenIcon, ClipboardListIcon, UserIcon, SettingsIcon, LogOutIcon, MenuIcon, XIcon, ChevronDownIcon,} from 'lucide-react';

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
        <Link href={route('dashboard', undefined, false)} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 shadow-sm">
                <CubeLogoSmall size={16} className="text-white" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-gray-900">
                Learn<span className="text-[#5a3585]">Gen</span>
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
        <header className="hidden lg:flex fixed inset-x-0 top-0 z-40 h-[64px] items-center justify-between border-b border-gray-200 bg-white px-8">
            {/* Left: Logo */}
            <Logo />

            {/* Center: Nav links */}
            <nav className="flex items-center gap-1">
                {navItems.map(({ label, href, icon: Icon }) => (
                    <Link
                        key={label}
                        href={href}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all
                            ${isActive(href)
                                ? 'bg-violet-100 text-[#5a3585]'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                            }`}
                    >
                        <Icon className={`h-4 w-4 ${isActive(href) ? 'text-[#5a3585]' : 'text-gray-400'}`} />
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
    const { url } = usePage().props;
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
            <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex h-[60px] items-center justify-between border-b border-gray-200 bg-white px-4">
                <Logo />
                <button
                    onClick={() => setOpen((v) => !v)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                    aria-label="Toggle menu"
                >
                    {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
                </button>
            </header>

            {/* Backdrop */}
            <div
                onClick={() => setOpen(false)}
                className={`lg:hidden fixed inset-0 z-30 bg-black/20 backdrop-blur-sm transition-opacity duration-300
                    ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            />

            {/* Drawer */}
            <div className={`lg:hidden fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white border-r border-gray-200
                transform transition-transform duration-300 ease-in-out
                ${open ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {/* Drawer header */}
                <div className="flex h-[60px] flex-shrink-0 items-center justify-between border-b border-gray-100 px-5">
                    <Logo />
                    <button
                        onClick={() => setOpen(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"
                    >
                        <XIcon className="h-4 w-4" />
                    </button>
                </div>

                {/* Main nav */}
                <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-4 py-6">
                    <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-gray-400">Menu</p>
                    {navItems.map(({ label, href, icon: Icon }) => (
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
                            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors
                                ${isActive(href) ? 'bg-violet-100' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                                <Icon className={`h-4 w-4 ${isActive(href) ? 'text-violet-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                            </div>
                            <span className="font-medium">{label}</span>
                            {isActive(href) && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-500" />}
                        </Link>
                    ))}
                </nav>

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
        <div className="min-h-screen bg-gray-50 text-gray-900">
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