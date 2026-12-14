import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import ExportMenu from '../../components/ExportMenu';
import Icon from '../../components/Icon';
import Markdown from '../../components/Markdown';
import PageHead from '../../components/PageHead';
import ShareDialog from '../../components/ShareDialog';
import AppLayout from '../../layouts/AppLayout';
import { formatLongDate } from '../../lib/format';
import { useT } from '../../lib/i18n';

export default function Show({ note }) {
    const t = useT();
    const { locale } = usePage().props;
    const [confirming, setConfirming] = useState(false);
    const [sharing, setSharing] = useState(false);
    const [coverFailed, setCoverFailed] = useState(false);

    const remove = () => router.delete(`/notes/${note.id}`, { data: { to: 'index' } });

    return (
        <article className="mx-auto max-w-4xl pb-20">
            <PageHead title={note.title} />

            <Link href="/notes" className="text-xs font-semibold uppercase tracking-wider text-brand-600 hover:underline dark:text-brand-400">
                ← {t('All notes')}
            </Link>

            {note.cover && !coverFailed && (
                <div className="mt-6 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
                    <img src={note.cover} alt="" onError={() => setCoverFailed(true)} className="max-h-[480px] w-full object-cover" />
                </div>
            )}

            <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
                <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                    {note.title}
                </h1>

                <div className="flex shrink-0 items-center gap-1.5">
                <Link
                    href={`/notes/${note.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    <Icon name="pencil" className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('Edit')}</span>
                </Link>
                <button
                    type="button"
                    onClick={() => setSharing(true)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                        note.share_url
                            ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950 dark:text-brand-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                >
                    <Icon name="share" className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('Share')}</span>
                </button>
                <ExportMenu note={note} />
                <button
                    type="button"
                    onClick={() => setConfirming(true)}
                    title={t('Delete')}
                    aria-label={t('Delete')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950 dark:hover:text-red-300"
                >
                    <Icon name="trash" className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('Delete')}</span>
                </button>
                </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                <span>{formatLongDate(note.updated_at, locale)}</span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span>{t(':count min read', { count: note.reading_time })}</span>
            </div>

            {note.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {note.tags.map((tag) => (
                        <Link
                            key={tag}
                            href="/notes"
                            data={{ tag }}
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 transition hover:bg-brand-100 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-brand-900 dark:hover:text-brand-300"
                        >
                            #{tag}
                        </Link>
                    ))}
                </div>
            )}

            <hr className="my-8 border-slate-200 dark:border-slate-800" />

            <Markdown source={note.content} />

            <hr className="my-12 border-slate-200 dark:border-slate-800" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <Link href="/notes" className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200">
                    ← {t('To notes')}
                </Link>
                <Link href={`/notes/${note.id}/edit`} className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
                    {t('Edit')} →
                </Link>
            </div>

            <ShareDialog open={sharing} noteId={note.id} shareUrl={note.share_url} onClose={() => setSharing(false)} />

            <ConfirmDialog
                open={confirming}
                title={t('Delete note')}
                message={t('Are you sure you want to delete ":name"?', { name: note.title })}
                confirmText={t('Delete')}
                danger
                onConfirm={remove}
                onClose={() => setConfirming(false)}
            />
        </article>
    );
}

Show.layout = (page) => <AppLayout>{page}</AppLayout>;
