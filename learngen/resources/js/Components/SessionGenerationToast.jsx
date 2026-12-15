import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { AlertTriangle, CheckCircle, Loader2, X } from 'lucide-react';
import axios from 'axios';

const STORAGE_KEY = 'learngen.sessionGeneration';
const POLL_INTERVAL_MS = 2000;
const ACTIVE_STATUSES = ['queued', 'pending', 'processing'];

const SessionGenerationContext = createContext(null);

function loadStoredGeneration() {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
}

function persistGeneration(generation) {
    if (!generation) {
        window.localStorage.removeItem(STORAGE_KEY);
        return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(generation));
}

function statusCopy(status) {
    if (status === 'queued') return 'Queued';
    if (status === 'pending') return 'Waiting for worker';
    if (status === 'processing') return 'Generating session';
    if (status === 'completed') return 'Session ready';
    if (status === 'failed') return 'Generation failed';
    return 'Session generation';
}

export function SessionGenerationProvider({ children }) {
    const [generation, setGenerationState] = useState(() => loadStoredGeneration());
    const pollRef = useRef(null);

    const setGeneration = useCallback((next) => {
        setGenerationState((current) => {
            const resolved = typeof next === 'function' ? next(current) : next;
            persistGeneration(resolved);
            return resolved;
        });
    }, []);

    const clearPolling = useCallback(() => {
        if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
        }
    }, []);

    const dismissGeneration = useCallback(() => {
        clearPolling();
        setGeneration(null);
    }, [clearPolling, setGeneration]);

    const pollGeneration = useCallback(async (jobId) => {
        try {
            const response = await axios.get(route('session.generation.status', { jobId }));
            const data = response.data;

            if (data.status === 'completed') {
                clearPolling();
                setGeneration({
                    jobId,
                    status: 'completed',
                    result: data.result,
                    title: data.result?.session?.title,
                    updatedAt: Date.now(),
                });
                router.reload({ only: ['sessions'] });
                return;
            }

            if (data.status === 'failed') {
                clearPolling();
                setGeneration({
                    jobId,
                    status: 'failed',
                    error: data.error || 'Generation failed. Please try again.',
                    updatedAt: Date.now(),
                });
                return;
            }

            setGeneration((current) => ({
                ...current,
                jobId,
                status: data.status || 'pending',
                updatedAt: Date.now(),
            }));
        } catch (error) {
            setGeneration((current) => ({
                ...current,
                jobId,
                status: 'processing',
                error: error?.response?.data?.message,
                updatedAt: Date.now(),
            }));
        }
    }, [clearPolling, setGeneration]);

    const startPolling = useCallback((jobId) => {
        clearPolling();
        pollGeneration(jobId);
        pollRef.current = setInterval(() => pollGeneration(jobId), POLL_INTERVAL_MS);
    }, [clearPolling, pollGeneration]);

    const startGeneration = useCallback((jobId, meta = {}) => {
        const next = {
            jobId,
            status: 'pending',
            title: meta.title,
            technique: meta.technique,
            updatedAt: Date.now(),
        };

        setGeneration(next);
        startPolling(jobId);
    }, [setGeneration, startPolling]);

    const failGeneration = useCallback((message) => {
        clearPolling();
        setGeneration({
            status: 'failed',
            error: message || 'Failed to queue generation. Please try again.',
            updatedAt: Date.now(),
        });
    }, [clearPolling, setGeneration]);

    const viewGeneratedSession = useCallback(() => {
        const redirectUrl = generation?.result?.redirectUrl;
        if (!redirectUrl) return;
        dismissGeneration();
        window.location.assign(redirectUrl);
    }, [dismissGeneration, generation]);

    useEffect(() => {
        if (generation?.jobId && ACTIVE_STATUSES.includes(generation.status)) {
            startPolling(generation.jobId);
        }

        return clearPolling;
    }, []);

    const value = useMemo(() => ({
        generation,
        startGeneration,
        failGeneration,
        dismissGeneration,
    }), [dismissGeneration, failGeneration, generation, startGeneration]);

    return (
        <SessionGenerationContext.Provider value={value}>
            {children}
            <SessionGenerationToast
                generation={generation}
                onDismiss={dismissGeneration}
                onView={viewGeneratedSession}
            />
        </SessionGenerationContext.Provider>
    );
}

export function useSessionGeneration() {
    const context = useContext(SessionGenerationContext);

    if (!context) {
        throw new Error('useSessionGeneration must be used inside SessionGenerationProvider.');
    }

    return context;
}

function SessionGenerationToast({ generation, onDismiss, onView }) {
    if (!generation) return null;

    const isActive = ACTIVE_STATUSES.includes(generation.status);
    const isCompleted = generation.status === 'completed';
    const isFailed = generation.status === 'failed';
    const isLimitError = isFailed && generation.error?.includes('Daily limit');

    return (
        <div className="fixed bottom-4 right-4 z-[90] w-[calc(100vw-2rem)] max-w-sm">
            <div className="rounded-2xl border border-brand-pale/10 bg-brand-deeper/95 p-4 text-brand-pale shadow-2xl shadow-black/40 backdrop-blur-xl">
                <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isCompleted
                            ? 'border-green-500/20 bg-green-500/10 text-green-400'
                            : isLimitError
                                ? 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                                : isFailed
                                    ? 'border-red-500/20 bg-red-500/10 text-red-400'
                                    : 'border-brand-accent/20 bg-brand-accent/10 text-brand-accent'
                    }`}>
                        {isActive && <Loader2 className="h-5 w-5 animate-spin" />}
                        {isCompleted && <CheckCircle className="h-5 w-5" />}
                        {isFailed && <AlertTriangle className="h-5 w-5" />}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-sm font-bold leading-5">{statusCopy(generation.status)}</p>
                                <p className="mt-0.5 truncate text-xs font-medium text-brand-pale/50">
                                    {generation.title || generation.result?.session?.title || 'Study session'}
                                </p>
                            </div>
                            {!isActive && (
                                <button
                                    type="button"
                                    onClick={onDismiss}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-brand-pale/45 transition hover:bg-brand-surface/40 hover:text-brand-pale"
                                    aria-label="Dismiss generation notification"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <p className="mt-2 text-xs leading-5 text-brand-pale/60">
                            {isActive && 'You can keep using LearnGen. This will update when the session is ready.'}
                            {isCompleted && 'Your generated session is ready to open.'}
                            {isFailed && (generation.error || 'Something went wrong while generating the session.')}
                        </p>

                        {isCompleted && generation.result?.redirectUrl && (
                            <button
                                type="button"
                                onClick={onView}
                                className="mt-3 rounded-xl bg-brand-accent px-4 py-2 text-xs font-bold text-brand-deeper transition hover:bg-brand-light"
                            >
                                View Session
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
