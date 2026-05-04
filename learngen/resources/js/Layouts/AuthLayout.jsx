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
            </div>
        </>
    );
}