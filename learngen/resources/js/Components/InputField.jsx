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
                </label>
                {rightLabel}
            </div>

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
        </div>
    );
}