import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Plus, Filter, ArrowUpDown, Upload, X } from 'lucide-react';
import { useState, useCallback } from 'react';
import Modal from '@/Components/Modal';

const GENERATED_POMODORO_SESSION_KEY = 'learngen.generatedPomodoroSession';
const GENERATED_LEITNER_SESSION_KEY = 'learngen.generatedLeitnerSession';

export default function Sessions() {
    const [showModal, setShowModal] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        availabletime: '',
        difficulty: 'medium',
        technique: 'pomodoro',
        cardCount: 20,
        file: null,
    });

    const [fileName, setFileName] = useState('');
    const [fileError, setFileError] = useState('');
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [progressMessage, setProgressMessage] = useState('');
    const [extractedText, setExtractedText] = useState('');
    const [generatedPrompt, setGeneratedPrompt] = useState('');

    // Reset entire form
    const resetForm = useCallback(() => {
        setFormData({
            title: '',
            availabletime: '',
            difficulty: 'medium',
            technique: 'pomodoro',
            cardCount: 20,
            file: null,
        });
        setFileName('');
        setFileError('');
        setErrors({});
        setProgressMessage('');
        setExtractedText('');
        setGeneratedPrompt('');
    }, []);

    const openModal = () => setShowModal(true);

    const closeModal = () => {
        resetForm();
        setShowModal(false);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCardCountChange = (value) => {
        setFormData(prev => ({ ...prev, cardCount: Number(value) }));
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

    const removeFile = () => {
        setFormData(prev => ({ ...prev, file: null }));
        setFileName('');
        setFileError('');

        // Reset file input
        const fileInput = document.getElementById('file-upload');
        if (fileInput) fileInput.value = '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isLoading) {
            return;
        }

        // Client-side validation
        const nextErrors = {};
        if (!formData.title || formData.title.trim() === '') {
            nextErrors.title = 'Please enter a session title.';
        }

        const available = Number(formData.availabletime);
        if (!formData.availabletime || Number.isNaN(available) || available < 10) {
            nextErrors.availabletime = 'Please enter available time (minimum 10 minutes).';
        }

        if (formData.technique === 'leitner') {
            const count = Number(formData.cardCount);
            if (!formData.cardCount || Number.isNaN(count) || count < 1 || count > 70) {
                nextErrors.cardCount = 'Please select between 1 and 70 cards.';
            }
        }

        if (fileError) {
            nextErrors.file = fileError;
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        setIsLoading(true);
        setProgressMessage('Uploading file, extracting text, and generating your session. Please wait...');
        setExtractedText('');
        setGeneratedPrompt('');

        const form = new FormData();
        form.append('title', formData.title);
        form.append('availableTime', formData.availabletime);
        form.append('difficulty', formData.difficulty);
        form.append('technique', formData.technique);
        if (formData.technique === 'leitner') {
            form.append('cardCount', formData.cardCount);
        }
        if (formData.file) form.append('file', formData.file);

        window.axios.post('/session/generate', form, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Accept': 'application/json',
            },
            onUploadProgress: (progressEvent) => {
                if (progressEvent.total) {
                    const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setProgressMessage(`Uploading file: ${percentage}%`);
                }
            },
        })
            .then((response) => {
                const responseData = response?.data?.data ?? {};
                const returnedText = responseData?.extractedText ?? '';
                const sessionData = responseData?.session ?? null;
                const redirectUrl = responseData?.redirectUrl;

                if (!sessionData) {
                    setErrors({ general: 'Session data not received from server. Please try again.' });
                    setProgressMessage('');
                    return;
                }

                setProgressMessage(sessionData ? 'Study session generated successfully.' : 'Text extracted successfully.');
                setExtractedText(returnedText);
                setGeneratedPrompt(responseData?.prompt ?? '');

                if (formData.technique === 'pomodoro') {
                    if (sessionData?.sessions?.length || sessionData?.phases?.length) {
                        window.sessionStorage.setItem(GENERATED_POMODORO_SESSION_KEY, JSON.stringify(sessionData));
                        window.location.assign(redirectUrl ?? route('sessions.pomodoro'));
                    } else {
                        setErrors({ general: 'Invalid Pomodoro session data. Please try again.' });
                    }
                } else if (formData.technique === 'leitner') {
                    if (sessionData?.cards && sessionData.cards.length > 0) {
                        window.sessionStorage.setItem(GENERATED_LEITNER_SESSION_KEY, JSON.stringify(sessionData));
                        window.location.assign(redirectUrl ?? route('sessions.leitner'));
                    } else {
                        setErrors({ general: 'No flashcards generated. Please try again with different settings.' });
                    }
                }
            })
            .catch((error) => {
                const serverErrors = error?.response?.data?.errors;
                if (serverErrors) {
                    setErrors(serverErrors);
                } else {
                    setErrors({ general: 'Failed to generate session.' });
                }
                setProgressMessage('');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    // Preset card count options for quick selection
    const cardPresets = [10, 20, 30, 40, 50, 60, 70];

    return (
        <AuthenticatedLayout>
            <Head title="Sessions" />

            <div className="min-h-screen bg-[#f8f4ff] font-sans">

                <div className="sticky top-0 z-10 bg-[#f8f4ff]/80 backdrop-blur-md border-b border-brand-pale/40 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="fade-up">
                            <p className="section-label">Sessions</p>
                            <h1 className="font-sans text-3xl font-semibold text-brand-mid mt-0.5">
                                Your Sessions
                            </h1>
                            <p className="mt-1 text-sm text-brand-accent/60">
                                Manage your learning sessions and view reports.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <Link
                                href={route('sessions.pomodoro')}
                                className="rounded-xl border border-brand-pale/60 bg-white px-4 py-2 text-sm font-medium text-brand-mid transition-all hover:border-brand-accent/40 hover:text-brand-accent"
                            >
                                Pomodoro
                            </Link>
                            <Link
                                href={route('sessions.leitner')}
                                className="rounded-xl border border-brand-pale/60 bg-white px-4 py-2 text-sm font-medium text-brand-mid transition-all hover:border-brand-accent/40 hover:text-brand-accent"
                            >
                                Leitner
                            </Link>
                        </div>

                        <button
                            onClick={openModal}
                            className="flex items-center gap-2 bg-overlay hover:bg-brand-overlay text-white
                                px-5 py-2.5 rounded-xl font-medium text-sm transition-all active:scale-95 shadow-sm
                                shadow-brand-mid/20 hover:shadow-brand-overlay/30"
                        >
                            <Plus className="h-4 w-4" /> Generate Session
                        </button>
                    </div>
                </div>

                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 space-y-6">
                    {/* search + filter row */}
                    <div className="flex flex-col sm:flex-row gap-3 fade-up delay-100">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Quick search…"
                                className="w-full h-[42px] bg-white border border-brand-pale/50 rounded-xl px-4 text-sm
                                    text-brand-mid placeholder:text-brand-accent/30 focus:outline-none focus:border-brand-accent/50 focus:ring-2 focus:ring-brand-pale/40 transition-all shadow-sm"
                            />
                        </div>

                        <div className="flex items-center gap-2 bg-white border border-brand-pale/50 rounded-xl px-4 shadow-sm h-[42px]">
                            <Filter className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-accent/60 whitespace-nowrap">Filter:</span>
                            <select className="bg-transparent text-brand-mid text-sm focus:outline-none cursor-pointer appearance-none border-none h-full">
                                <option>Type</option>
                                <option>Subject</option>
                                <option>Duration</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2 bg-white border border-brand-pale/50 rounded-xl px-4 shadow-sm h-[42px]">
                            <ArrowUpDown className="h-4 w-4 text-brand-accent flex-shrink-0" />
                            <span className="text-xs text-brand-accent/60 whitespace-nowrap">Sort:</span>
                            <select className="bg-transparent text-brand-mid text-sm focus:outline-none cursor-pointer appearance-none border-none h-full">
                                <option>Date</option>
                                <option>Status</option>
                                <option>Name</option>
                            </select>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 border-b border-brand-pale/40 fade-up delay-100">
                        {['all', 'completed', 'paused'].map((tab) => (
                            <button
                                key={tab}
                                className={`px-5 py-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px
                                    ${'border-transparent text-brand-accent/40 hover:text-brand-accent/70'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Empty State */}
                    <div className="flex flex-col items-center justify-center py-24 text-center fade-up delay-200">
                        <div className="w-20 h-20 rounded-2xl bg-brand-pale/30 border border-brand-pale/50 flex items-center justify-center mb-6 shadow-sm">
                            <span className="text-4xl">📚</span>
                        </div>
                        <h3 className="font-sans text-2xl font-semibold text-brand-mid mb-2">No sessions yet</h3>
                        <p className="text-sm text-brand-accent/50 max-w-sm mb-8">Start a session to view its report. Your learning history will appear here.</p>
                        <button
                            onClick={openModal}
                            className="flex items-center gap-2 bg-overlay hover:bg-brand-overlay text-white px-6 py-3 rounded-xl font-medium text-sm transition-all active:scale-95 shadow-sm shadow-brand-mid/20"
                        >
                            <Plus className="h-4 w-4" />Generate Your First Session
                        </button>
                    </div>
                </div>
            </div>

            {/* FAB */}
            <button
                onClick={openModal}
                disabled={isLoading}
                className={`fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg shadow-brand-accent/30
                    hover:-translate-y-1 hover:shadow-brand-accent/40 hover:shadow-xl transition-all duration-200 ${isLoading ? 'cursor-not-allowed opacity-70 hover:translate-y-0' : ''}`}
            >
                <Plus className="h-5 w-5" />
            </button>

            {/* Modal */}
            <Modal show={showModal} onClose={closeModal} maxWidth="md">
                <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto rounded-3xl bg-white">
                    <div className="max-w-lg mx-auto">

                        {/* Header */}
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="font-sans text-2xl font-semibold text-secondary">
                                    Generate New Session
                                </h2>
                                <p className="text-sm text-brand-accent/60 mt-1">Fill in the details below to create your session.</p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="h-8 w-8 flex items-center justify-center rounded-lg text-[#9B6FD4]
                                    hover:bg-brand-pale/100 hover:text-brand-accent transition-all"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Session Title */}
                            <div>
                                <label className="block text-xs font-normal uppercase tracking-widest text-[#5a3585] mb-2 mt-10">
                                    Session Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Data Analytics Chapter 3"
                                    className="w-full px-5 py-3 bg-white border border-brand-pale/60 text-[#5a3585] rounded-2xl placeholder:text-brand-accent/30 text-sm
                                        focus:outline-none focus:border-[#432866] focus:ring-1 focus:ring-brand-pale/20 transition-all" required
                                />
                                {errors.title && <p className="mt-2 text-xs text-red-500">{errors.title}</p>}
                            </div>

                            {/* Study Technique */}
                            <div>
                                <label className="block text-xs font-normal uppercase tracking-widest text-[#5a3585] mb-2">
                                    Study Technique
                                </label>
                                <select
                                    name="technique"
                                    value={formData.technique}
                                    onChange={handleInputChange}
                                    className="w-full px-5 py-3 bg-white border border-brand-pale/60 text-[#9B6FD4] rounded-2xl
                                        text-sm focus:outline-none focus:border-[#432866] focus:ring-1 focus:ring-brand-pale/20 transition-all"
                                >
                                    <option value="pomodoro">Pomodoro Technique</option>
                                    <option value="leitner">Leitner System</option>
                                </select>
                            </div>

                            {/* Available Time */}
                            <div>
                                <label className="block text-xs font-normal uppercase tracking-widest text-[#5a3585] mb-2 mt-5">
                                    Available Time (minutes)
                                </label>
                                <input
                                    type="number"
                                    name="availabletime"
                                    value={formData.availabletime}
                                    onChange={handleInputChange}
                                    placeholder="60"
                                    min="10"
                                    className="w-full px-5 py-3 bg-white border border-brand-pale/60 text-[#5a3585] rounded-2xl
                                        placeholder:text-brand-accent/30 text-sm focus:outline-none focus:border-[#432866] focus:ring-1 focus:ring-brand-pale/20 transition-all"
                                    required
                                />
                                {errors.availabletime && <p className="mt-2 text-xs text-red-500">{errors.availabletime}</p>}
                            </div>

                            {/* Difficulty */}
                            <div>
                                <label className="block text-xs font-normal uppercase tracking-widest text-[#5a3585] mb-2 mt-5">
                                    Difficulty Level
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['easy', 'medium', 'hard'].map((level) => (
                                        <label
                                            key={level}
                                            className={`flex items-center justify-center py-3 rounded-2xl border cursor-pointer text-sm font-medium transition-all capitalize
                                                ${formData.difficulty === level
                                                    ? 'border-[#9B6FD4] bg-[#E0C8FF]/60 text-[#5a3585]'
                                                    : 'border-brand-pale/50 text-[#9B6FD4] hover:border-brand-accent/40 hover:text-brand-accent/70'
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

                            
                            {/* Leitner Card Count — only shown when technique is leitner */}
                            {formData.technique === 'leitner' && (
                                <div className="rounded-xl border border-[#E0C8FF] bg-[#faf7ff] p-5 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-xs font-normal uppercase tracking-widest text-[#5a3585]">Number of Cards</label>
                                        <span className="text-sm font-semibold text-[#432866] bg-[#E0C8FF]/70 px-4 py-2 rounded-lg">
                                            {formData.cardCount} / 70
                                        </span>
                                    </div>

                                    {/* Slider */}
                                    <div className="relative">
                                        <input
                                            type="range"
                                            min="1"
                                            max="70"
                                            value={formData.cardCount}
                                            onChange={(e) => handleCardCountChange(e.target.value)}
                                            className="w-full h-2 rounded-full appearance-none cursor-pointer"
                                            style={{
                                                background: `linear-gradient(to right, #9B6FD4 0%, #9B6FD4 ${(formData.cardCount / 70) * 100}%, #E0C8FF ${(formData.cardCount / 70) * 100}%, #E0C8FF 100%)`,
                                            }}
                                        />
                                    </div>

                                    {/* Quick preset buttons */}
                                    <div className="flex gap-1.5 flex-wrap">
                                        {cardPresets.map((preset) => (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => handleCardCountChange(preset)}
                                                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all
                                                    ${formData.cardCount === preset
                                                        ? 'bg-[#9B6FD4] text-white shadow-sm'
                                                        : 'bg-[#E0C8FF]/50 text-[#5a3585] hover:bg-[#E0C8FF]'
                                                    }`}
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>

                                    <p className="text-[11px] text-[#9B6FD4]/70">
                                        Cards will be distributed across 3 Leitner boxes. Maximum is 70 cards.
                                    </p>

                                    {errors.cardCount && <p className="text-xs text-red-500">{errors.cardCount}</p>}
                                </div>
                            )}

                            {/* File Upload */}
                            <div>
                                <label className="block text-xs font-normal uppercase tracking-widest text-[#5a3585] mb-2">
                                    Upload Material
                                </label>
                                <div className="border-2 border-dashed border-brand-pale/60 rounded-xl p-6 text-center hover:border-brand-accent/50 hover:bg-brand-pale/10 transition-all group">
                                    <Upload className="h-7 w-7 text-brand-accent/40 mx-auto mb-2" />
                                    <p className="text-sm text-[#9B6FD4] mb-4">PDF, DOCX, or TXT — max 10MB</p>

                                    <input
                                        type="file"
                                        accept=".pdf,.docx,.txt"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="file-upload"
                                        disabled={!!formData.file}
                                    />

                                    {!formData.file && (
                                        <label
                                            htmlFor="file-upload"
                                            className="inline-block px-5 py-2.5 bg-violet-100 hover:bg-violet-200 text-[#432866] 
                                                text-sm font-medium rounded-xl cursor-pointer transition-all"
                                        >Choose File</label>
                                    )}

                                    {fileName && (
                                        <div className="mt-4 flex items-center justify-between bg-white border border-brand-pale/60 rounded-xl px-5 py-4">
                                            <p className="text-sm font-medium text-[#5a3585] truncate pr-4">
                                                ✓ {fileName}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={removeFile}
                                                className="text-red-500 hover:bg-red-50 p-1 rounded-lg transition-colors"
                                            >
                                                <X className="h-5 w-5" />
                                            </button>
                                        </div>
                                    )}

                                    {fileError && <p className="mt-3 text-xs text-red-500">{fileError}</p>}
                                    {errors.file && <p className="mt-3 text-xs text-red-500">{errors.file}</p>}
                                </div>
                            </div>

                            {/* Errors & Extracted Text Preview */}
                            {errors.general && (
                                <p className="text-sm text-red-500">{errors.general}</p>
                            )}

                            
                            {/* Submit Buttons */}
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-3 text-sm text-gray-500 hover:bg-red-100 hover:text-red-500 rounded-2xl transition-all"
                                >
                                    Cancel
                                </button>

                                
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    aria-busy={isLoading}
                                    className={`px-6 py-3 text-white text-sm font-medium rounded-2xl transition-all shadow-sm 
                                        ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-overlay hover:bg-brand-overlay'}`}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                                            </svg>
                                            Generating session...
                                        </span>
                                    ) : 'Generate Session'}
                                </button>
                            </div>

                            {isLoading && (
                                <div className="rounded-2xl border border-brand-pale/50 bg-brand-pale/10 px-4 py-3 text-center text-sm text-brand-accent/80 mt-2">
                                    {progressMessage}
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
