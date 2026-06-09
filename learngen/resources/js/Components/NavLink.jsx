import {Head, usePage} from '@/inertiajs/react';
import { useState } from 'react';
import Authenticated from '@/Components/AuthenticatedLayout';
import {SearchIcon, BellIcon} from 'lucide-react';
import DashboardNav from '@/Components/AuthenticatedLayout';

export default function NavLinks ({title='Dashboard', children}) {
    const {auth} = usePage().props;
    const user = auth?.user;
    const [search, setSearch] = useState('');

    return (
        <>
            <Head title={`${title} — LearnGen`}/>

            <div className="min-h-screen bg-[#0F0820]" STYLE={{fontFamily: 'var(--font-sans'}}>
                <DashboardNav />
                <div className="sticky top-0 z-30 flex h-[68px] flex-shrink-0 items-center justify-between border-b border-border-default bg-[0F0820]/90 px-8 backdrop-blur-xl">
                    <div className="relative w-72">
                        <SearchIcon className="absolute left-3.5 top-1/2"></SearchIcon>
                    </div>
                </div>
            </div>
        </>
    )
}