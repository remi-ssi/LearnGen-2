import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown, Upload, X } from 'lucide-react';
import { useState } from 'react';
import Modal from '@/Components/Modal';

export default function Sessions() {
    const [showModal, setShowModal] = useState(false);
    const openModal = () => setShowModal(true);
    const closeModal = () => setShowModal(false);
    const [activeTab, setActiveTab] = useState('all');

    const [formData, setFormData] = useState({
        title: '',
        availabletime: '',
        difficulty: 'medium',
        technique: 'pomodoro',
        file: null,
    });

    const [fileName, setFileName] = useState('');
    const [fileError, setFileError] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFileError('');
        if (!file) return;

        const allowedTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
        ];
        const maxSize = 10 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {
            setFileError('Only PDF, DOCX, and TXT files are allowed');
            return;
        }
        if (file.size > maxSize) {
            setFileError('File size must be less than 10MB');
            return;
        }

        setFormData(prev => ({ ...prev, file }));
        setFileName(file.name);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const form = new FormData();
        form.append('title', formData.title);
        form.append('availableTime', formData.availabletime);
        form.append('difficulty', formData.difficulty);
        form.append('technique', formData.technique);
        if (formData.file) form.append('file', formData.file);

        router.post('/session/generate', form, {
            onSuccess: () => { closeModal(); },
            onError: (errors) => { console.error(errors); },
        });
    };

    const tabs = ['all', 'completed', 'paused'];

    return (
        <AuthenticatedLayout>
            <Head title="Sessions" />

            <div className="min-h-screen bg-[#f8f4ff]">

                {/* ── Sticky top bar ── */}
                <div className="sticky top-0 z-10 bg-[#f8f4ff]/80 backdrop-blur-md border-b border-brand-pale/40 px-8 py-4">
                    <div className="max-w-screen-xl mx-auto flex items-center justify-between">
                        <div className="fade-up">
                            <p className="section-label">Sessions</p>
                            <h1 className="font-display text-3xl font-semibold text-brand-mid mt-0.5">
                                Your Sessions
                            </h1>
                            <p className="mt-1 text-sm text-brand-accent/60">
                                Manage your learning sessions and view reports.
                            </p>
                        </div>

                        <button
                            onClick={openModal}
                            className="flex items-center gap-2 bg-brand-mid hover:bg-brand-overlay text-white
                                px-5 py-2.5 rounded-xl font-medium text-sm transition-all active:scale-95 shadow-sm
                                shadow-brand-mid/20 hover:shadow-brand-overlay/30"
                        >
                            <Plus className="h-4 w-4" />
                            Generate Session
                        </button>
                    </div>
                </div>

                <div className="max-w-screen-xl mx-auto px-8 py-8 space-y-6">

                    {/* ── Search + Filter row ── */}
                    <div className="flex flex-col sm:flex-row gap-3 fade-up delay-100">

                        {/* Search */}
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick search…"
                                className="w-full bg-white border border-brand-pale/50 rounded-xl px-4 py-2.5 text-sm
                                    text-brand-mid placeholder:text-brand-accent/30
                                    focus:outline-none focus:border-brand-accent/50 focus:ring-2 focus:ring-brand-pale/40
                                    transition-all shadow-sm"
                            />
                        </div>

                        {/* Filter */}
                        <div className="flex items-center gap-2 bg-white border border-brand-pale/50 rounded-xl px-4 py-2.5 shadow-sm">
                            <Filter className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-accent/60 whitespace-nowrap">Filter:</span>
                            <select className="bg-transparent text-brand-mid text-sm focus:outline-none cursor-pointer appearance-none border-none">
                                <option>Type</option>
                                <option>Subject</option>
                                <option>Duration</option>
                            </select>
                        </div>

                        {/* Sort */}
                        <div className="flex items-center gap-2 bg-white border border-brand-pale/50 rounded-xl px-4 py-2 shadow-sm">
                            <ArrowUpDown className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-accent/60 whitespace-nowrap">Sort:</span>
                            <select className="bg-transparent text-brand-mid text-sm focus:outline-none cursor-pointer appearance-none border-none">
                                <option>Date</option>
                                <option>Status</option>
                                <option>Name</option>
                            </select>
                        </div>
                    </div>

                    {/* ── Tabs ── */}
                    <div className="flex gap-1 border-b border-brand-pale/40 fade-up delay-100">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px
                                    ${activeTab === tab
                                        ? 'border-brand-accent text-brand-accent'
                                        : 'border-transparent text-brand-accent/40 hover:text-brand-accent/70'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* ── Empty State ── */}
                    <div className="flex flex-col items-center justify-center py-24 text-center fade-up delay-200">
                        <div className="w-20 h-20 rounded-2xl bg-brand-pale/30 border border-brand-pale/50
                            flex items-center justify-center mb-6 shadow-sm">
                            <span className="text-4xl">📚</span>
                        </div>

                        <h3 className="font-display text-2xl font-semibold text-brand-mid mb-2">
                            No sessions yet
                        </h3>
                        <p className="text-sm text-brand-accent/50 max-w-sm mb-8">
                            Start a session to view its report. Your learning history will appear here.
                        </p>

                        <button
                            onClick={openModal}
                            className="flex items-center gap-2 bg-brand-mid hover:bg-brand-overlay text-white
                                px-6 py-3 rounded-xl font-medium text-sm transition-all active:scale-95
                                shadow-sm shadow-brand-mid/20"
                        >
                            <Plus className="h-4 w-4" />
                            Generate Your First Session
                        </button>
                    </div>

                </div>
            </div>

            {/* ── FAB ── */}
            <button
                onClick={openModal}
                className="fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full
                    bg-brand-accent text-white shadow-lg shadow-brand-accent/30
                    hover:-translate-y-1 hover:shadow-brand-accent/40 hover:shadow-xl transition-all duration-200"
            >
                <Plus className="h-5 w-5" />
            </button>

            {/* ── Modal ── */}
            <Modal show={showModal} onClose={closeModal} maxWidth="lg">
                <div className="p-6 max-h-[85vh] overflow-y-auto">
                    <div className="max-w-xl mx-auto">

                        {/* Modal header */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="font-display text-2xl font-semibold text-brand-mid">
                                    Generate New Session
                                </h2>
                                <p className="text-xs text-brand-accent/50 mt-0.5">Fill in the details below to create your session.</p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="h-8 w-8 flex items-center justify-center rounded-lg text-brand-accent/40
                                    hover:bg-brand-pale/30 hover:text-brand-accent transition-all"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Session Title */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-brand-accent/60 mb-2">
                                    Session Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Data Analytics Chapter 3"
                                    className="w-full px-4 py-2.5 bg-white border border-brand-pale/60 text-brand-mid rounded-xl
                                        placeholder:text-brand-accent/30 text-sm
                                        focus:outline-none focus:border-brand-accent/50 focus:ring-2 focus:ring-brand-pale/40 transition-all"
                                    required
                                />
                            </div>

                            {/* Available Time */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-brand-accent/60 mb-2">
                                    Available Time (minutes)
                                </label>
                                <input
                                    type="number"
                                    name="availabletime"
                                    value={formData.availabletime}
                                    onChange={handleInputChange}
                                    placeholder="60"
                                    min="10"
                                    className="w-full px-4 py-2.5 bg-white border border-brand-pale/60 text-brand-mid rounded-xl
                                        placeholder:text-brand-accent/30 text-sm
                                        focus:outline-none focus:border-brand-accent/50 focus:ring-2 focus:ring-brand-pale/40 transition-all"
                                    required
                                />
                            </div>

                            {/* Difficulty */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-brand-accent/60 mb-2">
                                    Difficulty Level
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['easy', 'medium', 'hard'].map((level) => (
                                        <label
                                            key={level}
                                            className={`flex items-center justify-center py-2.5 rounded-xl border cursor-pointer
                                                text-sm font-medium transition-all capitalize
                                                ${formData.difficulty === level
                                                    ? 'border-brand-accent bg-brand-pale/30 text-brand-accent'
                                                    : 'border-brand-pale/50 text-brand-accent/40 hover:border-brand-accent/40 hover:text-brand-accent/70'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="difficulty"
                                                value={level}
                                                checked={formData.difficulty === level}
                                                onChange={handleInputChange}
                                                className="hidden"
                                            />
                                            {level}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Technique */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-brand-accent/60 mb-2">
                                    Study Technique
                                </label>
                                <select
                                    name="technique"
                                    value={formData.technique}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 bg-white border border-brand-pale/60 text-brand-mid rounded-xl
                                        text-sm focus:outline-none focus:border-brand-accent/50 focus:ring-2 focus:ring-brand-pale/40 transition-all"
                                >
                                    <option value="pomodoro">Pomodoro Technique</option>
                                    <option value="feynman">Feynman Technique</option>
                                </select>
                            </div>

                            {/* File Upload */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-widest text-brand-accent/60 mb-2">
                                    Upload Material
                                </label>
                                <div className="border-2 border-dashed border-brand-pale/60 rounded-xl p-6 text-center
                                    hover:border-brand-accent/50 hover:bg-brand-pale/10 transition-all group">
                                    <Upload className="h-7 w-7 text-brand-accent/40 group-hover:text-brand-accent mx-auto mb-2 transition-colors" />
                                    <p className="text-sm text-brand-accent/50 mb-3">PDF, DOCX, or TXT — max 10MB</p>

                                    <input
                                        type="file"
                                        accept=".pdf,.docx,.txt"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="inline-block px-4 py-2 bg-brand-accent hover:bg-brand-surface text-white
                                            text-xs font-medium rounded-xl cursor-pointer transition-all"
                                    >
                                        Choose File
                                    </label>

                                    {fileName && (
                                        <p className="mt-3 text-xs text-green-600 font-medium">✓ {fileName}</p>
                                    )}
                                    {fileError && (
                                        <p className="mt-3 text-xs text-red-500">{fileError}</p>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2.5 text-sm text-brand-accent/60 hover:text-brand-accent
                                        hover:bg-brand-pale/20 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-brand-mid hover:bg-brand-overlay text-white text-sm
                                        font-medium rounded-xl transition-all shadow-sm shadow-brand-mid/20"
                                >
                                    Generate
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}