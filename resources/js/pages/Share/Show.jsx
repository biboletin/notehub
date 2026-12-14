import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Markdown from '../../components/Markdown';
import PageHead from '../../components/PageHead';
import PublicLayout from '../../layouts/PublicLayout';
import { formatLongDate } from '../../lib/format';
import { useT } from '../../lib/i18n';

export default function Show({ note }) {
    const t = useT();
    const { locale, appName } = usePage().props;
    const [coverFailed, setCoverFailed] = useState(false);

    return (
        <article className="pb-20 pt-8">
            <PageHead title={note.title} />
            <Head>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            {note.cover && !coverFailed && (
                <div className="overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
                    <img src={note.cover} alt="" onError={() => setCoverFailed(true)} className="max-h-[480px] w-full object-cover" />
                </div>
            )}

            <h1 className="mt-8 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
                {note.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                <span>{formatLongDate(note.updated_at, locale)}</span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span>{t(':count min read', { count: note.reading_time })}</span>
            </div>

            {note.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {note.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            #{tag}
                        </span>
                    ))}
                </div>
            )}

            <hr className="my-8 border-slate-200 dark:border-slate-800" />

            <Markdown source={note.content} />

            <hr className="my-12 border-slate-200 dark:border-slate-800" />

            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                {t('Shared via')}{' '}
                <Link href="/" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
                    {appName}
                </Link>
            </p>
        </article>
    );
}

Show.layout = (page) => <PublicLayout>{page}</PublicLayout>;
