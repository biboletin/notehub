import InputError from './InputError';

/** Етикет + поле + съобщение за грешка. `action` е по желание линк до етикета (напр. "Забравена парола?"). */
export default function Field({ label, htmlFor, error, action, children }) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {label}
                </label>
                {action}
            </div>
            {children}
            <InputError message={error} id={htmlFor ? `${htmlFor}-error` : undefined} />
        </div>
    );
}
