export default function InputField({label, id, type='text', value, onChange, placeholder, autoComplete, error, rightLabel, required = true,}) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <label htmlFor={id} className="text-[11px] uppercase tracking-[1.5px] text-text-muted">
                {label}
                </label>
                {rightLabel}
            </div>

            <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} required={required}
                className="w-full rounded-xl border border-border-default bg-purple-950/30 px-4 py-3 text-sm text-text-primary placeholder-text-muted/40 outline-none transition-colors focus:border-accent/60"/>
            {error && <p className="text-xs text-red-400/80">{error}</p>}    
        </div>
    );
}