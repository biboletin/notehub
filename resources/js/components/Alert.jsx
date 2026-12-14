const STYLES = {
    success: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    error: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200',
    info: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export default function Alert({ type = 'info', children, className = '' }) {
    if (!children) return null;

    return (
        <div
            role={type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl px-4 py-3 text-sm ${STYLES[type]} ${className}`}
        >
            {children}
        </div>
    );
}
