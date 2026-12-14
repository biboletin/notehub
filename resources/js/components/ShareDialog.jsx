import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useT } from '../lib/i18n';
import Button from './Button';
import Modal from './Modal';

export default function ShareDialog({ open, noteId, shareUrl, onClose }) {
    const t = useT();
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    const act = (method) => {
        const visit = {
            preserveScroll: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
        };

        // router.delete(url, options) няма аргумент за данни, за разлика от post.
        if (method === 'delete') router.delete(`/notes/${noteId}/share`, visit);
        else router.post(`/notes/${noteId}/share`, {}, visit);
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
        } catch (e) {
            /* clipboard може да е недостъпен — полето остава за ръчно копиране */
        }
    };

    return (
        <Modal open={open} onClose={onClose} labelledBy="share-title">
            <h2 id="share-title" className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {t('Sharing')}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
                {shareUrl ? t('Anyone with the link can view this note.') : t('Generate a public link to view this note.')}
            </p>

            {shareUrl && (
                <div className="mt-4 flex items-center gap-2">
                    <input
                        readOnly
                        value={shareUrl}
                        onFocus={(e) => e.target.select()}
                        aria-label={t('Public link')}
                        className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                    />
                    <Button type="button" onClick={copy} className="w-auto whitespace-nowrap px-3 py-2 text-xs">
                        {copied ? t('Copied') : t('Copy')}
                    </Button>
                </div>
            )}

            <div className="mt-6 flex gap-3">
                {shareUrl ? (
                    <>
                        <Button type="button" variant="secondary" loading={busy} onClick={() => act('delete')} className="py-2.5">
                            {t('Stop sharing')}
                        </Button>
                        <Button type="button" onClick={onClose} className="py-2.5">
                            {t('Done')}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button type="button" variant="secondary" onClick={onClose} className="py-2.5">
                            {t('Cancel')}
                        </Button>
                        <Button type="button" loading={busy} onClick={() => act('post')} className="py-2.5">
                            {t('Generate')}
                        </Button>
                    </>
                )}
            </div>
        </Modal>
    );
}
