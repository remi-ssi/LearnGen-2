import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown } from 'lucide-react';

export default function Sessions() {
    return (
        <AuthenticatedLayout>
            <Head title="Sessions" />

            <div className="min-h-screen bg-[#0A0618] p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-text-primary">Sessions</h1>
                            <p className="text-text-muted mt-1">Manage your learning sessions and view reports</p>
                        </div>

                        <button className="flex items-center gap-2 bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-2xl font-medium transition-all active:scale-95">
                            <Plus className="h-5 w-5" />
                            Generate Session
                        </button>
                    </div>

                    {/* Filters and Search */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        {/* Search Bar */}
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick Search..."
                                className="w-full bg-[#1A1428] border border-border-default rounded-2xl px-5 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50"
                            />
                        </div>

                        {/* Filter & Sort */}
                        <div className="flex gap-3">
                            <div className="flex items-center gap-2 bg-[#1A1428] border border-border-default rounded-2xl px-5 py-3">
                                <Filter className="h-4 w-4 text-text-muted" />
                                <span className="text-sm text-text-muted">Filter by:</span>
                                <select className="bg-transparent text-text-primary focus:outline-none cursor-pointer">
                                    <option>Type</option>
                                    <option>Subject</option>
                                    <option>Duration</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2 bg-[#1A1428] border border-border-default rounded-2xl px-5 py-3">
                                <ArrowUpDown className="h-4 w-4 text-text-muted" />
                                <span className="text-sm text-text-muted">Sort by:</span>
                                <select className="bg-transparent text-text-primary focus:outline-none cursor-pointer">
                                    <option>Date</option>
                                    <option>Status</option>
                                    <option>Name</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-border-default mb-8">
                        <button className="px-6 py-4 text-sm font-medium border-b-2 border-accent text-accent">
                            All
                        </button>
                        <button className="px-6 py-4 text-sm font-medium text-text-muted hover:text-text-primary transition-colors">
                            Completed
                        </button>
                        <button className="px-6 py-4 text-sm font-medium text-text-muted hover:text-text-primary transition-colors">
                            Paused
                        </button>
                    </div>

                    {/* Empty State */}
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-24 h-24 rounded-3xl bg-purple-950/30 flex items-center justify-center mb-6">
                            <div className="text-[60px] opacity-40">📚</div>
                        </div>
                        
                        <h3 className="text-2xl font-semibold text-text-primary mb-3">
                            No sessions yet
                        </h3>
                        <p className="text-text-muted max-w-md mb-8">
                            Start a session to view its report. Your learning history will appear here.
                        </p>

                        <button className="flex items-center gap-3 bg-accent hover:bg-accent/90 text-white px-8 py-4 rounded-2xl font-medium transition-all active:scale-95">
                            <Plus className="h-5 w-5" />
                            Generate Your First Session
                        </button>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}