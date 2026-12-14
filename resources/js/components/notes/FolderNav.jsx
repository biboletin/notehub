import { useState } from 'react';
import { useT } from '../../lib/i18n';
import Icon from '../Icon';

const NONE = '__none__';

/** Ред от страничната лента. Приема пуснати бележки (drag & drop) и показва действия при посочване. */
function FolderRow({ id, name, color, count, active, onSelect, onRename, onDelete, onDropNote }) {
    const t = useT();
    const [over, setOver] = useState(false);

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                const noteId = e.dataTransfer.getData('text/plain');
                if (noteId) onDropNote(noteId, id);
            }}
            className={`group flex items-center gap-2 rounded-lg px-2 py-0.5 text-[0.85rem] transition ${
                over
                    ? 'bg-brand-100 outline-2 outline-dashed outline-offset-1 outline-brand-500 dark:bg-brand-900'
                    : active
                      ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
        >
            <button
                type="button"
                onClick={onSelect}
                aria-current={active ? 'true' : undefined}
                className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left focus:outline-none focus-visible:underline"
            >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                <span className="truncate">{name}</span>
            </button>

            {onRename ? (
                <span className="flex shrink-0 gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                    <button
                        type="button"
                        onClick={onRename}
                        title={t('Rename')}
                        aria-label={t('Rename')}
                        className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                    >
                        <Icon name="pencil" className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        title={t('Delete')}
                        aria-label={t('Delete')}
                        className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-red-600 dark:hover:bg-slate-700 dark:hover:text-red-300"
                    >
                        <Icon name="trash" className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>
                </span>
            ) : null}
            <span className={`shrink-0 px-1 text-[0.7rem] text-slate-400 ${onRename ? 'group-hover:hidden' : ''}`}>{count}</span>
        </div>
    );
}

/** Папки: вертикален списък на десктоп (variant="list") и чипове на мобилно (variant="chips"). */
export default function FolderNav({ variant, folders, totals, active, onSelect, onRename, onDelete, onDropNote }) {
    const t = useT();

    if (variant === 'chips') {
        const chip = (id, label, color) => (
            <button
                key={id || 'all'}
                type="button"
                onClick={() => onSelect(id)}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium ${
                    active === id
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                }`}
            >
                {color && <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: color }} />}
                {label}
            </button>
        );

        return (
            <div className="mb-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
                {chip('', t('All notes'))}
                {chip(NONE, t('No folder'))}
                {folders.map((f) => chip(String(f.id), f.name, f.color))}
            </div>
        );
    }

    return (
        <nav className="space-y-0.5" aria-label={t('Folders')}>
            <FolderRow id="" name={t('All notes')} color="#0f172a" count={totals.all} active={active === ''} onSelect={() => onSelect('')} onDropNote={onDropNote} />
            <FolderRow id={NONE} name={t('No folder')} color="#cbd5e1" count={totals.none} active={active === NONE} onSelect={() => onSelect(NONE)} onDropNote={onDropNote} />
            {folders.map((f) => (
                <FolderRow
                    key={f.id}
                    id={String(f.id)}
                    name={f.name}
                    color={f.color}
                    count={f.notes_count}
                    active={active === String(f.id)}
                    onSelect={() => onSelect(String(f.id))}
                    onRename={() => onRename(f)}
                    onDelete={() => onDelete(f)}
                    onDropNote={onDropNote}
                />
            ))}
        </nav>
    );
}
