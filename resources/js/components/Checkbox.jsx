export default function Checkbox({ id, label, ...props }) {
    return (
        <div className="flex items-center gap-2">
            <input
                id={id}
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-900"
                {...props}
            />
            <label htmlFor={id} className="text-sm text-slate-600 dark:text-slate-400">
                {label}
            </label>
        </div>
    );
}
