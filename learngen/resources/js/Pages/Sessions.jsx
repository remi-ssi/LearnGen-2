import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Upload, X, BookOpen, Clock, ChevronRight, MoreVertical, Trash2, AlertTriangle, FileText, PenLine } from 'lucide-react';
import { useState, useCallback, useRef, useEffect } from 'react';
import Modal from '@/Components/Modal';
import axios from 'axios';
import { useSessionGeneration } from '@/Components/SessionGenerationToast';

const statusStyles = {
    'In Progress': {
        statusColor: 'text-yellow-400',
        dotColor: 'bg-yellow-400',
        ring: 'ring-yellow-400/25',
        pulse: 'animate-pulse-glow',
    },
    Completed: {
        statusColor: 'text-green-400',
        dotColor: 'bg-green-400',
        ring: 'ring-green-400/25',
        pulse: '',
    },
    Terminated: {
        statusColor: 'text-red-400',
        dotColor: 'bg-red-400',
        ring: 'ring-red-400/25',
        pulse: '',
    },
};

function CardMenu({ onDelete }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (ref.current && !ref.current.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div ref={ref} className="relative">
            <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(!open); }}
                className="h-7 w-7 flex items-center justify-center rounded-lg text-brand-pale/30 hover:text-brand-pale/70 hover:bg-brand-surface/40 transition-all"
            >
                <MoreVertical className="h-4 w-4" />
            </button>
            {open && (
                <div className="absolute top-full right-0 mt-1 w-48 bg-[#120D1A] border border-brand-pale/10 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] z-50 overflow-hidden py-1">
                    <button
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); setOpen(false); onDelete(); }}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Permanently Delete
                    </button>
                </div>
            )}
        </div>
    );
}

function ProgressBar({ value, text }) {
    return (
        <div className="flex items-center gap-3 w-full">
            <span className="text-sm font-bold text-brand-pale min-w-[36px]">{text || `${value}%`}</span>
            <div className="flex-1 h-2 rounded-full bg-brand-surface/40 overflow-hidden border border-brand-pale/5">
                <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-mid to-brand-accent transition-all duration-700 shadow-[0_0_10px_rgba(155,111,212,0.3)]"
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );
}

function SessionCard({ session, onDelete }) {
    const styles = statusStyles[session.status] ?? statusStyles['In Progress'];

    return (
        <div className="glass-card px-6 py-5 shadow-md hover:border-brand-accent/35 hover:bg-brand-surface/25 transition-all duration-300 group">
            <div className="flex items-start gap-4">
                <div className="w-11 h-12 rounded-xl bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center flex-shrink-0 transition-colors duration-255 group-hover:border-brand-accent/30 text-brand-accent">
                    <BookOpen className="h-5 w-5" />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div>
                            <h3 className="font-display font-semibold text-brand-pale text-base leading-tight">
                                {session.title}
                            </h3>
                            <p className="text-xs text-brand-light mt-0.5 font-medium">
                                {session.technique}
                            </p>
                            <p className="text-xs text-brand-pale/35 mt-1 font-medium">
                                {session.date}
                            </p>
                        </div>

                        <div className="flex items-start gap-2">
                            <div className="flex flex-col items-start sm:items-end gap-1.5 sm:min-w-[200px]">
                                <span className="flex items-center gap-1.5 text-xs text-brand-pale/45 font-medium">
                                    <Clock className="h-3.5 w-3.5" />
                                    {session.duration}
                                </span>
                                <ProgressBar value={session.progress} text={session.progressText} />
                            </div>
                            <CardMenu onDelete={() => onDelete(session)} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                        <span className={`flex items-center gap-1.5 text-xs font-semibold ${styles.statusColor}`}>
                            <span className={`w-2 h-2 rounded-full ring-4 ${styles.dotColor} ${styles.ring} ${styles.pulse}`} />
                            {session.status}
                        </span>
                        <Link href={session.href} className="flex items-center gap-1 text-xs font-semibold text-brand-accent hover:text-brand-light transition-colors">
                            View Session <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Sessions({ sessions = [] }) {
    const { startGeneration, failGeneration } = useSessionGeneration();
    const [showModal, setShowModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sessionToDelete, setSessionToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const filtered = sessions.filter((s) => {
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const titleMatch = (s.title || '').toLowerCase().includes(q);
            const techMatch = (s.technique || '').toLowerCase().includes(q);
            if (!titleMatch && !techMatch) return false;
        }
        return true;
    });

    const handleDeleteConfirm = useCallback(async () => {
        if (!sessionToDelete) return;
        setIsDeleting(true);
        try {
            await axios.delete(route('session.destroy', { session: sessionToDelete.id }));
            setSessionToDelete(null);
            router.reload({ only: ['sessions'] });
        } catch (err) {
            console.error('Failed to delete session', err);
        } finally {
            setIsDeleting(false);
        }
    }, [sessionToDelete]);

    const [formData, setFormData] = useState({
        title: '',
        availabletime: '',
        difficulty: 'medium',
        technique: 'pomodoro',
        cardCount: 20,
        input_mode: 'file',
        topic: '',
        topic_description: '',
        file: null,
    });

    const [fileName, setFileName] = useState('');
    const [fileError, setFileError] = useState('');
    const [errors, setErrors] = useState({});

    // Reset entire form
    const resetForm = useCallback(() => {
        setFormData({
            title: '',
            availabletime: '',
            difficulty: 'medium',
            technique: 'pomodoro',
            cardCount: 20,
            input_mode: 'file',
            topic: '',
            topic_description: '',
            file: null,
        });
        setFileName('');
        setFileError('');
        setErrors({});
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

        if (formData.input_mode === 'file') {
            if (fileError) {
                nextErrors.file = fileError;
            } else if (!formData.file) {
                nextErrors.file = 'Please upload a material file.';
            }
        } else {
            if (!formData.topic || formData.topic.trim() === '') {
                nextErrors.topic = 'Please enter a topic.';
            }
            if (!formData.topic_description || formData.topic_description.trim() === '') {
                nextErrors.topic_description = 'Please enter a description for the topic.';
            } else if (formData.topic_description.length > 3000) {
                nextErrors.topic_description = 'Description must not exceed 3000 characters.';
            }
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});

        const form = new FormData();
        form.append('title', formData.title);
        form.append('availableTime', formData.availabletime);
        form.append('difficulty', formData.difficulty);
        form.append('technique', formData.technique);
        if (formData.technique === 'leitner') {
            form.append('cardCount', formData.cardCount);
        }
        form.append('input_mode', formData.input_mode);
        if (formData.input_mode === 'file') {
            if (formData.file) form.append('file', formData.file);
        } else {
            form.append('topic', formData.topic);
            form.append('topic_description', formData.topic_description);
        }

        const generationTitle = formData.title;
        const generationTechnique = formData.technique;

        closeModal();

        window.axios.post('/session/generate', form, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Accept': 'application/json',
            },
        })
            .then((response) => {
                const jobId = response?.data?.data?.job_id;
                if (jobId) {
                    startGeneration(jobId, {
                        title: generationTitle,
                        technique: generationTechnique,
                    });
                } else {
                    failGeneration('No job ID received from server.');
                }
            })
            .catch((error) => {
                console.error('Queue session error:', error?.response?.status, error?.response?.data);
                const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
                failGeneration(serverMessage || 'Failed to queue generation. Please try again.');
            });
    };

    // Preset card count options for quick selection
    const cardPresets = [10, 20, 30, 40, 50, 60, 70];

    return (
        <AuthenticatedLayout>
            <Head title="Sessions" />

            <div className="min-h-screen bg-brand-deep font-sans relative">
                <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                <div className="sticky top-0 z-10 bg-brand-deep/70 backdrop-blur-md border-b border-brand-pale/10 px-6 md:px-8 py-4">
                    <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="fade-up">
                            <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">Sessions</p>
                            <h1 className="font-display text-3xl font-bold text-brand-pale mt-0.5">
                                Your Sessions
                            </h1>
                            <p className="mt-1 text-xs sm:text-sm text-brand-pale/60">
                                Manage your learning sessions and view reports.
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <button
                                onClick={openModal}
                                className="flex items-center gap-2 bg-brand-accent hover:bg-brand-light text-brand-deeper
                                    px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(155,111,212,0.3)] duration-300 hover:-translate-y-0.5"
                            >
                                <Plus className="h-4 w-4 stroke-[3px]" /> Generate Session
                            </button>
                        </div>
                    </div>
                </div>

                <div className="max-w-screen-xl mx-auto px-6 md:px-8 py-8 space-y-6 relative z-10">
                    {/* Search bar */}
                    <div className="fade-up delay-100 relative z-30">
                        <input
                            type="text"
                            placeholder="Quick search…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-[42px] bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-4 text-sm
                                text-brand-pale placeholder:text-brand-pale/30 focus:outline-none focus:border-brand-accent/50 focus:ring-1 focus:ring-brand-accent/25 transition-all shadow-sm"
                        />
                    </div>

                    {/* Session cards or empty state */}
                    {filtered.length > 0 ? (
                        <div className="flex flex-col gap-4 fade-up delay-200">
                            {filtered.map((session) => (
                                <SessionCard key={session.id} session={session} onDelete={setSessionToDelete} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-24 text-center fade-up delay-200">
                            <div className="w-20 h-20 rounded-2xl bg-brand-surface/30 border border-brand-pale/10 flex items-center justify-center mb-6 shadow-sm text-brand-accent animate-float">
                                <BookOpen className="h-9 w-9" />
                            </div>
                            <h3 className="font-display text-2xl font-bold text-brand-pale mb-2">No sessions yet</h3>
                            <p className="text-sm text-brand-pale/50 max-w-sm mb-8 leading-relaxed">
                                {sessions.length === 0 
                                    ? "Start a session to view its report. Your learning history will appear here."
                                    : "No sessions match this filter. Generate one or change your filter."}
                            </p>
                            <button
                                onClick={openModal}
                                className="flex items-center gap-2 bg-brand-accent hover:bg-brand-light text-brand-deeper px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md shadow-brand-accent/20 hover:-translate-y-0.5 duration-350"
                            >
                                <Plus className="h-4 w-4 stroke-[3px]" />Generate Session
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* FAB */}
            <button
                onClick={openModal}
                className={`fixed bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent hover:bg-brand-light text-brand-deeper shadow-lg shadow-brand-accent/25
                    hover:-translate-y-1 hover:shadow-brand-accent/45 hover:shadow-xl transition-all duration-300 z-20`}
            >
                <Plus className="h-5 w-5" />
            </button>

            {/* ─── GENERATE FORM MODAL ──────────────────────────────────────── */}
            <Modal show={showModal} onClose={closeModal} maxWidth="md">
                <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto text-brand-pale">
                    <div className="max-w-lg mx-auto">

                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="font-display text-2xl font-bold text-brand-pale">
                                    Generate New Session
                                </h2>
                                <p className="text-xs sm:text-sm text-brand-pale/50 mt-1 leading-relaxed">Fill in the details below to create your session.</p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="h-8 w-8 flex items-center justify-center rounded-lg text-brand-pale/50
                                    hover:bg-brand-surface/30 hover:text-brand-pale transition-all"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex items-center gap-2 mb-6 bg-brand-surface/20 p-1.5 rounded-xl">
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, input_mode: 'file' }))}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center ${
                                    formData.input_mode === 'file'
                                        ? 'bg-brand-accent text-brand-deeper shadow-sm'
                                        : 'text-brand-pale/60 hover:text-brand-pale hover:bg-brand-surface/30'
                                }`}
                            >
                                <FileText className="h-4 w-4 mr-1.5" />
                                Upload File
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, input_mode: 'topic' }))}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center ${
                                    formData.input_mode === 'topic'
                                        ? 'bg-brand-accent text-brand-deeper shadow-sm'
                                        : 'text-brand-pale/60 hover:text-brand-pale hover:bg-brand-surface/30'
                                }`}
                            >
                                <PenLine className="h-4 w-4 mr-1.5" />
                                Enter Topic
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Session Title */}
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Session Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Data Analytics Chapter 3"
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm
                                        focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all" required
                                />
                                {errors.title && <p className="mt-2 text-xs text-red-400 font-semibold">{errors.title}</p>}
                            </div>

                            {/* Study Technique */}
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Study Technique
                                </label>
                                <select
                                    name="technique"
                                    value={formData.technique}
                                    onChange={handleInputChange}
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl
                                        text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                >
                                    <option value="pomodoro" className="bg-brand-deeper text-brand-pale">Pomodoro Technique</option>
                                    <option value="leitner" className="bg-brand-deeper text-brand-pale">Leitner System</option>
                                </select>
                            </div>

                            {/* Available Time */}
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Available Time (minutes)
                                </label>
                                <input
                                    type="number"
                                    name="availabletime"
                                    value={formData.availabletime}
                                    onChange={handleInputChange}
                                    placeholder="60"
                                    min="10"
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl
                                        placeholder:text-brand-pale/30 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                    required
                                />
                                {errors.availabletime && <p className="mt-2 text-xs text-red-400 font-semibold">{errors.availabletime}</p>}
                            </div>

                            {/* Difficulty */}
                            <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Difficulty Level
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['easy', 'medium', 'hard'].map((level) => (
                                        <label
                                            key={level}
                                            className={`flex items-center justify-center py-3 rounded-2xl border cursor-pointer text-sm font-semibold transition-all capitalize
                                                ${formData.difficulty === level
                                                    ? 'border-brand-accent bg-brand-mid/50 text-brand-pale shadow-[0_0_12px_rgba(155,111,212,0.25)]'
                                                    : 'border-brand-pale/10 text-brand-pale/50 hover:border-brand-accent/40 hover:text-brand-pale'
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
                                <div className="rounded-2xl border border-brand-pale/10 bg-brand-surface/10 p-5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent">Number of Cards</label>
                                        <span className="text-xs font-bold text-brand-pale bg-brand-mid/50 border border-brand-pale/10 px-4 py-2 rounded-lg">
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
                                            className="w-full h-2 rounded-full appearance-none cursor-pointer bg-brand-surface/40"
                                            style={{
                                                background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${(formData.cardCount / 70) * 100}%, var(--border-default) ${(formData.cardCount / 70) * 100}%, var(--border-default) 100%)`,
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
                                                        ? 'bg-brand-accent text-brand-deeper font-bold shadow-sm shadow-brand-accent/20'
                                                        : 'bg-brand-surface/30 text-brand-pale/60 hover:bg-brand-surface/50 hover:text-brand-pale'
                                                    }`}
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>

                                    <p className="text-[11px] text-brand-pale/45 leading-relaxed">
                                        Cards will be distributed across 3 Leitner boxes. Maximum is 70 cards.
                                    </p>

                                    {errors.cardCount && <p className="text-xs text-red-400 font-semibold">{errors.cardCount}</p>}
                                </div>
                            )}

                            {/* Input Mode Dynamic Fields */}
                            {formData.input_mode === 'file' ? (
                                <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                        Upload Material
                                    </label>
                                    <div className="border-2 border-dashed border-brand-pale/15 rounded-2xl p-6 text-center hover:border-brand-accent/40 hover:bg-brand-surface/10 transition-all group">
                                        <Upload className="h-7 w-7 text-brand-accent/40 mx-auto mb-2 group-hover:text-brand-accent transition-colors" />
                                        <p className="text-xs text-brand-pale/60 mb-4 font-semibold">PDF, DOCX, or TXT — max 10MB</p>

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
                                                className="inline-block px-5 py-2.5 bg-brand-mid/50 border border-brand-pale/10 hover:border-brand-accent/30 text-brand-pale hover:bg-brand-surface/40 
                                                    text-xs font-bold rounded-xl cursor-pointer transition-all duration-300"
                                            >Choose File</label>
                                        )}

                                        {fileName && (
                                            <div className="mt-4 flex items-center justify-between bg-brand-surface/20 border border-brand-pale/10 rounded-xl px-5 py-3.5">
                                                <p className="text-sm font-semibold text-brand-light truncate pr-4">
                                                    ✓ {fileName}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={removeFile}
                                                    className="text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition-colors"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        )}

                                        {fileError && <p className="mt-3 text-xs text-red-400 font-semibold">{fileError}</p>}
                                        {errors.file && <p className="mt-3 text-xs text-red-400 font-semibold">{errors.file}</p>}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                            Topic
                                        </label>
                                        <input
                                            type="text"
                                            name="topic"
                                            value={formData.topic}
                                            onChange={handleInputChange}
                                            placeholder="e.g. World War II"
                                            className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm
                                                focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                        />
                                        {errors.topic && <p className="mt-2 text-xs text-red-400 font-semibold">{errors.topic}</p>}
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent">
                                                Topic Description
                                            </label>
                                            <span className={`text-[10px] font-bold ${formData.topic_description.length > 3000 ? 'text-red-400' : 'text-brand-pale/50'}`}>
                                                {formData.topic_description.length} / 3000
                                            </span>
                                        </div>
                                        <textarea
                                            name="topic_description"
                                            value={formData.topic_description}
                                            onChange={handleInputChange}
                                            placeholder="Provide a detailed description of what you want to learn about this topic..."
                                            rows={5}
                                            className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm
                                                focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all resize-y"
                                        />
                                        {errors.topic_description && <p className="mt-2 text-xs text-red-400 font-semibold">{errors.topic_description}</p>}
                                    </div>
                                </div>
                            )}

                            {/* Errors */}
                            {errors.general && (
                                <p className="text-sm text-red-400 font-semibold">{errors.general}</p>
                            )}

                            {/* Submit Buttons */}
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2.5 text-xs text-brand-pale/50 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all font-bold"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-6 py-2.5 text-brand-deeper text-xs font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(155,111,212,0.35)] bg-brand-accent hover:bg-brand-light"
                                >
                                    <span className="flex items-center gap-2">
                                        <Plus className="h-3.5 w-3.5 stroke-[3px]" />
                                        Generate Session
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={!!sessionToDelete} onClose={() => !isDeleting && setSessionToDelete(null)} maxWidth="sm">
                <div className="p-6 sm:p-8 text-brand-pale">
                    <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 mx-auto mb-5">
                        <AlertTriangle className="h-7 w-7 text-red-400" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-brand-pale text-center mb-2">Delete Session?</h3>
                    <p className="text-sm text-brand-pale/55 text-center leading-relaxed mb-1">
                        <span className="font-semibold text-brand-pale">{sessionToDelete?.title}</span>
                    </p>
                    <p className="text-xs text-brand-pale/40 text-center leading-relaxed mb-7">
                        This will permanently remove this session and all its data. This action cannot be undone.
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setSessionToDelete(null)}
                            disabled={isDeleting}
                            className="flex-1 px-4 py-2.5 text-sm font-semibold text-brand-pale/60 hover:text-brand-pale border border-brand-pale/10 hover:border-brand-pale/25 rounded-xl transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDeleteConfirm}
                            disabled={isDeleting}
                            className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-all shadow-lg shadow-red-500/20 disabled:opacity-60"
                        >
                            {isDeleting ? 'Deleting…' : 'Delete Permanently'}
                        </button>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
