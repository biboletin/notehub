import Spinner from './Spinner';

const VARIANTS = {
    primary:
        'bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900',
    secondary:
        'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
};

export default function Button({
    variant = 'primary',
    loading = false,
    disabled = false,
    type = 'submit',
    className = '',
    children,
    ...props
}) {
    const fullWidth = !/\bw-auto\b/.test(className);

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`flex ${fullWidth ? 'w-full' : ''} items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 ${VARIANTS[variant]} ${className}`}
            {...props}
        >
            {loading && <Spinner />}
            {children}
        </button>
    );
}
