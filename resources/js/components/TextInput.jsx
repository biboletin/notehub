import Icon from './Icon';

export const inputClasses =
    'w-full rounded-xl border bg-white py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600';

/** Текстово поле с по желание икона отляво и допълнителен елемент отдясно (напр. око за парола). */
export default function TextInput({ icon, trailing, invalid = false, className = '', ...props }) {
    const border = invalid
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30 dark:border-red-400/60'
        : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/30 dark:border-slate-700';

    return (
        <div className="relative">
            {icon && (
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-600">
                    <Icon name={icon} />
                </span>
            )}
            <input
                aria-invalid={invalid || undefined}
                {...props}
                className={`${inputClasses} ${border} ${icon ? 'pl-11' : 'pl-3.5'} ${trailing ? 'pr-11' : 'pr-3.5'} ${className}`}
            />
            {trailing && <div className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</div>}
        </div>
    );
}
