import { useEffect, useRef } from 'react';

/** Модален диалог върху нативния <dialog>: Esc, фокус и затъмнение идват от браузъра. */
export default function Modal({ open, onClose, labelledBy, children }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;

        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            aria-labelledby={labelledBy}
            onClose={onClose}
            onClick={(e) => e.target === ref.current && onClose()}
            className="m-auto w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-xl backdrop:bg-slate-900/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
            {open && <div className="p-6">{children}</div>}
        </dialog>
    );
}
