import {Link, usePage, router} from '@inertiajs/react';
import {CubeLogoSmall} from '@/Components/ApplicationLogo';
import {HomeIcon, BookOpenIcon, ClipboardListIcon, UserIcon, SettingsIcon, LogOutIcon} from 'lucide-react';

const navItems = [
    {label: 'Home', href:'/dashboard', icon:HomeIcon, route:'dashboard'},
    {label:'My Library', href:'/library', icon:BookOpenIcon, route:'library'},
    {label: 'Sessions', href:'/sessions', icon:ClipboardListIcon, route:'sessions'},
];

const bottomItems = [
    {label: 'Settings', href:'/settings', icon:SettingsIcon, route:'settings'},
];

function NavItem({label, href, icon:Icon, active}) {
    return (
        <Link href={href} className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all
            ${active ? 'bg-accent/20 text-text-primary' : 'text-text-muted hover:bg-purple-900/20 hover:text-text-primary'}`}>
            
            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors
                ${active ? 'bg-accent/30' : 'bg-purple-900/20 group-hover:bg-purple-900/40'} `
            }>
                <Icon className={`h-4 w-4 ${active ? 'text-accent' : 'text-text-muted group-hover:text-text-primary'}`}/>
            </div>

            <span className="font-medium">{label}</span>
            {active && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
        </Link>
    );
}

function ProfileItem() {
    const { auth } = usePage().props; // Get auth data from Inertia

    const handleLogout = () => {
        router.post('/logout', {}, {
            onSuccess: () => window.location.href = '/login', // or use Inertia.visit if preferred
        });
    };

    return (
        <div className="px-4 py-3">
            <div className="flex items-center gap-3 rounded-xl bg-purple-900/10 p-3 border border-border-default">
                {/* User Info */}
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-accent/20">
                    <UserIcon className="h-4 w-4 text-accent" />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="font-medium text-text-primary truncate">
                        {auth?.user?.name || [auth?.user?.first_name, auth?.user?.last_name].filter(Boolean).join(' ') || 'User'}
                    </div>
                    <div className="text-xs text-text-muted truncate">
                        {auth?.user?.email}
                    </div>
                </div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-red-500/10 hover:text-red-400 transition-all group"
                    title="Logout"
                >
                    <LogOutIcon className="h-4 w-4 group-hover:scale-110 transition-transform" />
                </button>
            </div>
        </div>
    );
}

export default function AuthenticatedLayout({ children }) {
    const { url } = usePage();

    const isActive = (href) => url.startsWith(href);

    return (
        <div className="min-h-screen bg-[#0A0618] text-text-primary">
            <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border-default bg-[#0f0820]">

                {/* Logo */}
                <div className="flex h-[68px] flex-shrink-0 items-center gap-3 border-b border-border-default px-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-950/60 ring-1 ring-accent/20">
                        <CubeLogoSmall size={20} />
                    </div>
                    <span className="font-display text-lg font-bold tracking-tight text-text-primary">
                        Learn<span className="text-accent">Gen</span>
                    </span>
                </div>

                {/* Main nav */}
                <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-6">
                    {navItems.map((item) => (
                        <NavItem key={item.label} {...item} active={isActive(item.href)} />
                    ))}
                </nav>

                {/* Divider */}
                <div className="mx-4 h-px bg-border-default" />

                {/* Bottom nav */}
                <nav className="flex flex-col gap-1 px-4 py-6">
                    {bottomItems.map((item) => (
                        <NavItem key={item.label} {...item} active={isActive(item.href)} />
                    ))}

                    <ProfileItem />
                </nav>

            </aside>

            <main className="ml-64 min-h-screen">
                {children}
            </main>
        </div>
    );
}