export default function Switch({ checked, onChange, label, description, disabled = false, id }) {
    return (
        <div className="flex items-start justify-between gap-6">
            <div>
                <label htmlFor={id} className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {label}
                </label>
                {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
            </div>

            <button
                id={id}
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900 ${
                    checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
            >
                <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        checked ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                />
            </button>
        </div>
    );
}
