<<<<<<< HEAD
import {Head, Link} from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';  
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout ({title, children}) {
    return (
        <>
            <Head title={title}/>
            <nav className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-border-default bg-dark/95 px-8 backdrop-blur-xl">
                <Link href={route('home')} className="flex items-center gap-2.5">
                    <CubeLogoSmall size={26}/>
                    <span className="font-display text-2xl font-bold tracking-[-0.5px] text-text-primary">
                        Learn<span className="text-accent">Gen</span>
                    </span>
                </Link>

                <Link href={route('home')} className="text-sm text-text-muted hover:text-text-primary transition-colors">
                <ArrowLeft className="h-4 w-4"/>Back to home</Link>
            </nav>

            <div className="min-h-screen bg-[#0A0618] pt-16 flex items-center justify-center px-6">
                {children}
=======
import { Head, Link } from '@inertiajs/react';
import { CubeLogoSmall } from '@/Components/ApplicationLogo';  
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';

export default function AuthLayout({ title, children }) {
    return (
        <>
            <Head title={title} />
            
            <nav className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-brand-pale/10 bg-brand-deep/80 px-6 sm:px-8 backdrop-blur-xl">
                <Link href={route('home')} className="flex items-center gap-2.5 no-underline">
                    <CubeLogoSmall size={24} />
                    <span className="font-display text-base font-bold tracking-tight text-brand-pale">
                        Learn<span className="text-brand-accent">Gen</span>
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    <Link 
                        href={route('home')} 
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-pale/60 hover:text-brand-pale transition-colors duration-300 no-underline"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span className="hidden sm:inline">Back to home</span>
                    </Link>
                </div>
            </nav>

            <div className="min-h-screen bg-brand-deep pt-16 flex items-center justify-center px-4 sm:px-6 relative overflow-hidden">
                <div className="hero-grid-bg absolute inset-0 opacity-40 pointer-events-none" />
                <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] rounded-full bg-brand-accent/5 blur-[120px] pointer-events-none animate-pulse-glow" />
                
                <div className="relative z-10 w-full flex justify-center py-8">
                    {children}
                </div>
>>>>>>> learngen-1/feat/updated-session
            </div>
        </>
    );
}