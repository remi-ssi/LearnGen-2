<<<<<<< HEAD
import AuthenticatedLayout from '@/Layouts/AuthLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Profile
                </h2>
            }
        >
            <Head title="Profile" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
=======
import { useState } from 'react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';

export default function Edit({ user, mustVerifyEmail, status }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // ── Profile Info Form ───────────────────────────────────────────────────
    const {
        data: infoData,
        setData: setInfoData,
        patch: patchInfo,
        errors: infoErrors,
        processing: infoProcessing,
        recentlySuccessful: infoSuccessful,
    } = useForm({
        first_name: user?.first_name || '',
        last_name:  user?.last_name  || '',
        email:      user?.email      || '',
    });

    // ── Password Form ───────────────────────────────────────────────────────
    const {
        data: passData,
        setData: setPassData,
        put: putPass,
        errors: passErrors,
        processing: passProcessing,
        recentlySuccessful: passSuccessful,
        reset: resetPass,
    } = useForm({
        current_password:      '',
        password:              '',
        password_confirmation: '',
    });

    // ── Delete Account Form ─────────────────────────────────────────────────
    const {
        data: deleteData,
        setData: setDeleteData,
        delete: deleteUser,
        errors: deleteErrors,
        processing: deleteProcessing,
        reset: resetDelete,
    } = useForm({ password: '' });

    const handleInfoSubmit = (e) => {
        e.preventDefault();
        patchInfo(route('profile.update'), { preserveScroll: true });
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
            onSuccess: () => { setShowDeleteModal(false); resetDelete(); },
        });
    };

    // shared input class
    const inputCls = 'w-full px-5 py-3 bg-brand-surface/20 border border-brand-pale/10 text-brand-pale rounded-2xl placeholder:text-brand-pale/35 text-sm focus:outline-none focus:border-brand-accent/60 focus:ring-1 focus:ring-brand-accent/25 transition-all';
    const labelCls = 'block text-[10px] font-bold uppercase tracking-[2px] text-brand-accent mb-2';
    const saveBtnCls = 'rounded-xl bg-brand-accent hover:bg-brand-light text-brand-deeper font-bold text-xs px-6 py-3 transition-all shadow-[0_0_15px_rgba(155,111,212,0.35)] hover:-translate-y-0.5 duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0';

    return (
        <AuthenticatedLayout>
            <Head title="Profile Settings" />

            <div className="min-h-screen bg-brand-deep font-sans relative">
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

                {/* Body */}
                <div className="max-w-4xl mx-auto px-6 md:px-8 py-10 space-y-8 relative z-10">

                    {/* Section 1: Profile Information */}
                    <section className="glass-card p-6 sm:p-8 border border-brand-pale/10 shadow-lg fade-up">
                        <h2 className="text-lg font-bold text-brand-pale font-display mb-2">Profile Information</h2>
                        <p className="text-xs text-brand-pale/45 mb-6">Update your account's name and email address.</p>

                        <form onSubmit={handleInfoSubmit} className="space-y-5 max-w-xl">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label htmlFor="first_name" className={labelCls}>First Name</label>
                                    <input
                                        id="first_name"
                                        type="text"
                                        value={infoData.first_name}
                                        onChange={(e) => setInfoData('first_name', e.target.value)}
                                        className={inputCls}
                                        required
                                    />
                                    {infoErrors.first_name && <p className="mt-2 text-xs text-red-400 font-semibold">{infoErrors.first_name}</p>}
                                </div>

                                <div>
                                    <label htmlFor="last_name" className={labelCls}>Last Name</label>
                                    <input
                                        id="last_name"
                                        type="text"
                                        value={infoData.last_name}
                                        onChange={(e) => setInfoData('last_name', e.target.value)}
                                        className={inputCls}
                                        required
                                    />
                                    {infoErrors.last_name && <p className="mt-2 text-xs text-red-400 font-semibold">{infoErrors.last_name}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="email" className={labelCls}>Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    value={infoData.email}
                                    onChange={(e) => setInfoData('email', e.target.value)}
                                    className={inputCls}
                                    required
                                />
                                {infoErrors.email && <p className="mt-2 text-xs text-red-400 font-semibold">{infoErrors.email}</p>}
                            </div>

                            {mustVerifyEmail && user?.email_verified_at === null && (
                                <p className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl px-4 py-3">
                                    Your email address is unverified.
                                </p>
                            )}

                            {status === 'profile-updated' && (
                                <p className="text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-xl px-4 py-3">
                                    Profile updated successfully.
                                </p>
                            )}

                            <div className="flex items-center gap-4 pt-2">
                                <button type="submit" disabled={infoProcessing} className={saveBtnCls}>
                                    {infoProcessing ? 'Saving…' : 'Save Profile'}
                                </button>
                                {infoSuccessful && (
                                    <span className="text-xs text-green-400 font-bold">Saved successfully.</span>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Section 2: Update Password */}
                    <section className="glass-card p-6 sm:p-8 border border-brand-pale/10 shadow-lg fade-up delay-100">
                        <h2 className="text-lg font-bold text-brand-pale font-display mb-2">Update Password</h2>
                        <p className="text-xs text-brand-pale/45 mb-6">Use a long, random password to keep your account secure.</p>

                        <form onSubmit={handlePassSubmit} className="space-y-5 max-w-xl">
                            <div>
                                <label htmlFor="current_password" className={labelCls}>Current Password</label>
                                <input
                                    id="current_password"
                                    type="password"
                                    value={passData.current_password}
                                    onChange={(e) => setPassData('current_password', e.target.value)}
                                    className={inputCls}
                                    autoComplete="current-password"
                                    required
                                />
                                {passErrors.current_password && <p className="mt-2 text-xs text-red-400 font-semibold">{passErrors.current_password}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className={labelCls}>New Password</label>
                                <input
                                    id="password"
                                    type="password"
                                    value={passData.password}
                                    onChange={(e) => setPassData('password', e.target.value)}
                                    className={inputCls}
                                    autoComplete="new-password"
                                    required
                                />
                                {passErrors.password && <p className="mt-2 text-xs text-red-400 font-semibold">{passErrors.password}</p>}
                            </div>

                            <div>
                                <label htmlFor="password_confirmation" className={labelCls}>Confirm New Password</label>
                                <input
                                    id="password_confirmation"
                                    type="password"
                                    value={passData.password_confirmation}
                                    onChange={(e) => setPassData('password_confirmation', e.target.value)}
                                    className={inputCls}
                                    autoComplete="new-password"
                                    required
                                />
                                {passErrors.password_confirmation && <p className="mt-2 text-xs text-red-400 font-semibold">{passErrors.password_confirmation}</p>}
                            </div>

                            <div className="flex items-center gap-4 pt-2">
                                <button type="submit" disabled={passProcessing} className={saveBtnCls}>
                                    {passProcessing ? 'Updating…' : 'Update Password'}
                                </button>
                                {passSuccessful && (
                                    <span className="text-xs text-green-400 font-bold">Password updated.</span>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* Section 3: Delete Account */}
                    <section className="glass-card p-6 sm:p-8 border border-red-500/10 bg-red-950/5 shadow-lg fade-up delay-200">
                        <h2 className="text-lg font-bold text-red-400 font-display mb-2">Delete Account</h2>
                        <p className="text-xs text-brand-pale/45 mb-6">Once your account is deleted, all resources and data will be permanently removed.</p>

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
                        Are you sure?
                    </h2>
                    <p className="mt-3 text-xs sm:text-sm text-brand-pale/65 leading-relaxed">
                        Once your account is deleted, all data will be permanently removed. Enter your password to confirm.
                    </p>

                    <div className="mt-6">
                        <label htmlFor="delete-password" className={labelCls}>Password</label>
                        <input
                            id="delete-password"
                            type="password"
                            value={deleteData.password}
                            onChange={(e) => setDeleteData('password', e.target.value)}
                            placeholder="Enter password to confirm"
                            className={inputCls}
                            required
                        />
                        {deleteErrors.password && <p className="mt-2 text-xs text-red-400 font-semibold">{deleteErrors.password}</p>}
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => { setShowDeleteModal(false); resetDelete(); }}
                            className="px-5 py-2.5 text-xs text-brand-pale/50 hover:bg-brand-surface/30 hover:text-brand-pale rounded-xl transition-all font-bold"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={deleteProcessing}
                            className="px-6 py-2.5 bg-red-500 text-brand-deeper font-bold text-xs rounded-xl hover:bg-red-400 transition-all shadow-[0_0_15px_rgba(239,68,68,0.25)] disabled:opacity-50"
                        >
                            {deleteProcessing ? 'Deleting…' : 'Delete Account'}
                        </button>
                    </div>
                </form>
            </Modal>
>>>>>>> learngen-1/feat/updated-session
        </AuthenticatedLayout>
    );
}
