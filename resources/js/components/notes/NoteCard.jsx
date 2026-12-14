import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { formatShortDate } from '../../lib/format';
import { useT } from '../../lib/i18n';
import Icon from '../Icon';

export default function NoteCard({ note, onTag, onDelete }) {
    const t = useT();
    const { locale } = usePage().props;
    const [coverFailed, setCoverFailed] = useState(false);

    return (
        <article
            draggable
            onDragStart={(e) => {
                if (e.target.closest('button')) return e.preventDefault();
                e.dataTransfer.setData('text/plain', String(note.id));
                e.dataTransfer.effectAllowed = 'move';
            }}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
            {note.cover && !coverFailed && (
                <div className="aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                        src={note.cover}
                        alt=""
                        loading="lazy"
                        draggable={false}
                        onError={() => setCoverFailed(true)}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                </div>
            )}

            <div className="flex flex-1 flex-col gap-3 p-5">
                <h3 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900 dark:text-slate-50">
                    {/* Линкът покрива цялата карта; тагове и "Изтрий" са над него (z-10). */}
                    <Link href={`/notes/${note.id}`} className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-500">
                        {note.title}
                    </Link>
                </h3>

                {note.excerpt && (
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{note.excerpt}</p>
                )}

                {note.code && (
                    <pre className="overflow-hidden rounded-lg bg-slate-900 px-3.5 py-3 font-mono text-[11px] leading-relaxed text-slate-100 dark:bg-slate-950">
                        <code>{note.code}</code>
                    </pre>
                )}

                {note.tags.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                        {note.tags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => onTag(tag)}
                                className="relative z-10 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-brand-100 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-brand-900 dark:hover:text-brand-300"
                            >
                                #{tag}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <footer className="flex items-center justify-between border-t border-slate-100 px-5 py-2.5 text-xs text-slate-500 dark:border-slate-800">
                <span>
                    {formatShortDate(note.updated_at, locale)} · {note.reading_time} {t('min')}
                </span>
                <button
                    type="button"
                    onClick={() => onDelete(note)}
                    title={t('Delete')}
                    aria-label={t('Delete')}
                    className="relative z-10 rounded-lg p-1.5 text-slate-400 opacity-100 transition hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 dark:hover:bg-red-950 dark:hover:text-red-300"
                >
                    <Icon name="trash" className="h-4 w-4" />
                </button>
            </footer>
        </article>
    );
}
