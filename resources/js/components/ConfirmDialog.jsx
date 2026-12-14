import { useT } from '../lib/i18n';
import Button from './Button';
import Modal from './Modal';

export default function ConfirmDialog({ open, title, message, confirmText, danger = false, onConfirm, onClose }) {
    const t = useT();

    return (
        <Modal open={open} onClose={onClose} labelledBy="confirm-title">
            <h2 id="confirm-title" className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {title}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{message}</p>

            <div className="mt-6 flex gap-3">
                <Button type="button" variant="secondary" onClick={onClose} className="py-2.5">
                    {t('Cancel')}
                </Button>
                <Button
                    type="button"
                    onClick={onConfirm}
                    className={`py-2.5 ${danger ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500' : ''}`}
                >
                    {confirmText ?? t('Confirm')}
                </Button>
            </div>
        </Modal>
    );
}
