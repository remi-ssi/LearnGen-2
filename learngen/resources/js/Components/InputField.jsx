<<<<<<< HEAD
export default function InputField({label, id, type='text', value, onChange, placeholder, autoComplete, error, rightLabel, required = true,}) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <label htmlFor={id} className="text-[11px] uppercase tracking-[1.5px] text-text-muted">
                {label}
=======
export default function InputField({
    label,
    id,
    type = 'text',
    value,
    onChange,
    placeholder,
    autoComplete,
    error,
    rightLabel,
    required = true,
}) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-[2px] text-brand-accent">
                    {label}
>>>>>>> learngen-1/feat/updated-session
                </label>
                {rightLabel}
            </div>

<<<<<<< HEAD
            <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} required={required}
                className="w-full rounded-xl border border-border-default bg-purple-950/30 px-4 py-3 text-sm text-text-primary placeholder-text-muted/40 outline-none transition-colors focus:border-accent/60"/>
            {error && <p className="text-xs text-red-400/80">{error}</p>}    
=======
            <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required={required}
                className="w-full rounded-2xl border border-brand-pale/10 bg-brand-surface/20 px-5 py-3 text-sm text-brand-pale placeholder:text-brand-pale/30 focus:outline-none focus:border-brand-accent/65 focus:ring-1 focus:ring-brand-accent/25 transition-all"
            />
            {error && <p className="text-xs text-red-400 font-semibold mt-0.5">{error}</p>}    
>>>>>>> learngen-1/feat/updated-session
        </div>
    );
}