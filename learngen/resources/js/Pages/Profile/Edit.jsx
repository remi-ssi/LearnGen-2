import { useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';

export default function Edit({ user, mustVerifyEmail, status }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Profile Info Form
    const {
        data: infoData,
        setData: setInfoData,
        patch: patchInfo,
        errors: infoErrors,
        processing: infoProcessing,
        recentlySuccessful: infoSuccessful,
    } = useForm({
        name: user?.name || '',
        email: user?.email || '',
    });

    // Password Form
    const {
        data: passData,
        setData: setPassData,
        put: putPass,
        errors: passErrors,
        processing: passProcessing,
        recentlySuccessful: passSuccessful,
        reset: resetPass,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    // Delete User Form
    const {
        data: deleteData,
        setData: setDeleteData,
        delete: deleteUser,
        errors: deleteErrors,
        processing: deleteProcessing,
        reset: resetDelete,
    } = useForm({
        password: '',
    });

    const handleInfoSubmit = (e) => {
        e.preventDefault();
        patchInfo(route('profile.update'), {
            preserveScroll: true,
        });
    };

    const handlePassSubmit = (e) => {
        e.preventDefault();
        putPass(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => resetPass(),
        });
    };

    const handleDeleteSubmit = (e) => {
        e.preventDefault();
        deleteUser(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeleteModal(false);
                resetDelete();
            },
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Profile Settings" />

            <div className="min-h-screen bg-brand-deep font-sans relative overflow-hidden">
                <div className="hero-grid-bg absolute inset-0 opacity-70 pointer-events-none" />

                {/* Header */}
                <div className="sticky top-0 z-10 bg-brand-deep/70 backdrop-blur-md border-b border-brand-pale/10 px-6 md:px-8 py-5">
                    <div className="max-w-4xl mx-auto">
                        <div className="fade-up">
                            <p className="text-[10px] uppercase tracking-[3px] font-bold text-brand-accent">Settings</p>
                            <h1 className="font-display text-3xl font-bold text-brand-pale mt-1">
                                Profile Settings
                            </h1>
                            <p className="mt-1.5 text-xs sm:text-sm text-brand-pale/60">
                                Update your profile information, password, and manage your account.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Body Content */}
                <div className="max-w-4xl mx-auto px-6 md:px-8 py-10 space-y-8 relative z-10">

                    {/* Section 1: Profile Information */}
                    <section className="glass-card p-6 sm:p-8 border border-brand-pale/10 shadow-lg fade-up">
                        <h2 className="text-lg font-bold text-brand-pale font-display mb-2">Profile Information</h2>
                        <p className="text-xs text-brand-pale/45 mb-6">Update your account's profile name and email address.</p>

                        <form onSubmit={handleInfoSubmit} className="space-y-5 max-w-xl">
                            <div>
                                <label htmlFor="name" className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Full Name
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={infoData.name}
                                    onChange={(e) => setInfoData('name', e.target.value)}
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/35 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                    required
                                />
                                {infoErrors.name && <p className="mt-2 text-xs text-red-400 font-semibold">{infoErrors.name}</p>}
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={infoData.email}
                                    onChange={(e) => setInfoData('email', e.target.value)}
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/35 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                    required
                                />
                                {infoErrors.email && <p className="mt-2 text-xs text-red-400 font-semibold">{infoErrors.email}</p>}
                            </div>

                            <div className="flex items-center gap-4 pt-2">
                                <button
                                    type="submit"
                                    disabled={infoProcessing}
                                    className="rounded-xl bg-brand-accent hover:bg-brand-light text-brand-deeper font-bold text-xs px-6 py-3 transition-all shadow-[0_0_15px_rgba(155,111,212,0.35)] hover:-translate-y-0.5 duration-200"
                                >
                                    Save Profile
                                </button>

                                {infoSuccessful && (
                                    <span className="text-xs text-green-400 font-bold animate-fade-in">
                                        Saved successfully.
                                    </span>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Section 2: Update Password */}
                    <section className="glass-card p-6 sm:p-8 border border-brand-pale/10 shadow-lg fade-up delay-100">
                        <h2 className="text-lg font-bold text-brand-pale font-display mb-2">Update Password</h2>
                        <p className="text-xs text-brand-pale/45 mb-6">Ensure your account is using a long, random password to stay secure.</p>

                        <form onSubmit={handlePassSubmit} className="space-y-5 max-w-xl">
                            <div>
                                <label htmlFor="current_password" className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Current Password
                                </label>
                                <input
                                    id="current_password"
                                    type="password"
                                    value={passData.current_password}
                                    onChange={(e) => setPassData('current_password', e.target.value)}
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                    required
                                />
                                {passErrors.current_password && <p className="mt-2 text-xs text-red-400 font-semibold">{passErrors.current_password}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    New Password
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={passData.password}
                                    onChange={(e) => setPassData('password', e.target.value)}
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                    required
                                />
                                {passErrors.password && <p className="mt-2 text-xs text-red-400 font-semibold">{passErrors.password}</p>}
                            </div>

                            <div>
                                <label htmlFor="password_confirmation" className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    value={passData.password_confirmation}
                                    onChange={(e) => setPassData('password_confirmation', e.target.value)}
                                    className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                                    required
                                />
                                {passErrors.password_confirmation && <p className="mt-2 text-xs text-red-400 font-semibold">{passErrors.password_confirmation}</p>}
                            </div>

                            <div className="flex items-center gap-4 pt-2">
                                <button
                                    type="submit"
                                    disabled={passProcessing}
                                    className="rounded-xl bg-brand-accent hover:bg-brand-light text-brand-deeper font-bold text-xs px-6 py-3 transition-all shadow-[0_0_15px_rgba(155,111,212,0.35)] hover:-translate-y-0.5 duration-200"
                                >
                                    Update Password
                                </button>

                                {passSuccessful && (
                                    <span className="text-xs text-green-400 font-bold animate-fade-in">
                                        Saved successfully.
                                    </span>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Section 3: Delete Account */}
                    <section className="glass-card p-6 sm:p-8 border border-red-500/10 bg-red-950/5 shadow-lg fade-up delay-200">
                        <h2 className="text-lg font-bold text-red-400 font-display mb-2">Delete Account</h2>
                        <p className="text-xs text-brand-pale/45 mb-6">Once your account is deleted, all of its resources and data will be permanently deleted.</p>

                        <div className="max-w-xl">
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300 font-bold text-xs px-6 py-3.5 transition-all shadow-sm hover:shadow-[0_0_15px_rgba(239,68,68,0.2)] duration-200"
                            >
                                Delete Account
                            </button>
                        </div>
                    </section>

                </div>
            </div>

            {/* Confirm Account Deletion Modal */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)} maxWidth="md">
                <form onSubmit={handleDeleteSubmit} className="p-6 sm:p-8 text-brand-pale">
                    <h2 className="font-display text-2xl font-bold text-red-400">
                        Are you sure you want to delete your account?
                    </h2>
                    <p className="mt-3 text-xs sm:text-sm text-brand-pale/65 leading-relaxed">
                        Once your account is deleted, all of its resources and data will be permanently deleted. Please enter your password to confirm you would like to permanently delete your account.
                    </p>

                    <div className="mt-6">
                        <label htmlFor="delete-password" className="block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2">
                            Password
                        </label>
                        <input
                            id="delete-password"
                            type="password"
                            value={deleteData.password}
                            onChange={(e) => setDeleteData('password', e.target.value)}
                            placeholder="Enter password to confirm"
                            className="w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/30 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all"
                            required
                        />
                        {deleteErrors.password && <p className="mt-2 text-xs text-red-400 font-semibold">{deleteErrors.password}</p>}
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setShowDeleteModal(false);
                                resetDelete();
                            }}
                            className="px-5 py-2.5 text-xs text-brand-pale/50 hover:bg-brand-surface/30 hover:text-brand-pale rounded-xl transition-all font-bold"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={deleteProcessing}
                            className="px-6 py-2.5 bg-red-500 text-brand-deeper font-bold text-xs rounded-xl hover:bg-red-400 transition-all shadow-[0_0_15px_rgba(239,68,68,0.25)]"
                        >
                            {deleteProcessing ? 'Deleting...' : 'Delete Account'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
