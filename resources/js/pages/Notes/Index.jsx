import { Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import Icon from '../../components/Icon';
import FilterChips from '../../components/notes/FilterChips';
import FolderNav from '../../components/notes/FolderNav';
import NoteCard from '../../components/notes/NoteCard';
import PageHead from '../../components/PageHead';
import PromptDialog from '../../components/PromptDialog';
import AppLayout from '../../layouts/AppLayout';
import { useT } from '../../lib/i18n';
import { clean } from '../../lib/query';

export default function Index({ notes, folders, filters, totals, recent }) {
    const t = useT();

    // Диалози: { kind: 'new-folder' | 'rename-folder' | 'delete-folder' | 'delete-note', item? }
    const [dialog, setDialog] = useState(null);
    const close = () => setDialog(null);

    const folderForm = useForm({ name: '' });

    const go = (patch) =>
        router.get('/notes', clean({ ...filters, ...patch }), { preserveScroll: true, preserveState: true, replace: true });

    const activeFolder = folders.find((f) => String(f.id) === filters.folder);
    const title = activeFolder ? activeFolder.name : filters.folder === '__none__' ? t('No folder') : t('My notes');

    const saveFolder = (name) => {
        folderForm.transform(() => ({ name }));

        const options = { preserveScroll: true, onSuccess: close };

        if (dialog.kind === 'new-folder') folderForm.post('/folders', options);
        else folderForm.put(`/folders/${dialog.item.id}`, options);
    };

    const deleteFolder = () => {
        const { id } = dialog.item;

        router.delete(`/folders/${id}`, {
            preserveScroll: true,
            onSuccess: () => {
                close();
                if (filters.folder === String(id)) go({ folder: '' });
            },
        });
    };

    const deleteNote = () => {
        router.delete(`/notes/${dialog.item.id}`, { preserveScroll: true, onSuccess: close });
    };

    const moveNote = (noteId, folderId) => {
        router.patch(
            `/notes/${noteId}/folder`,
            { folder_id: folderId === '' || folderId === '__none__' ? null : Number(folderId) },
            { preserveScroll: true },
        );
    };

    const nav = {
        folders,
        totals,
        active: filters.folder,
        onSelect: (folder) => go({ folder }),
        onRename: (folder) => {
            folderForm.clearErrors();
            setDialog({ kind: 'rename-folder', item: folder });
        },
        onDelete: (folder) => setDialog({ kind: 'delete-folder', item: folder }),
        onDropNote: moveNote,
    };

    return (
        <>
            <PageHead title={title} />

            <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
                {/* ===== Странична лента (десктоп) ===== */}
                <aside className="hidden lg:block">
                    <div className="sticky top-20">
                        <div className="mb-2 flex items-center justify-between">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('Folders')}</h2>
                            <button
                                type="button"
                                title={t('New folder')}
                                aria-label={t('New folder')}
                                onClick={() => {
                                    folderForm.clearErrors();
                                    setDialog({ kind: 'new-folder' });
                                }}
                                className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                                <Icon name="plus" className="h-4 w-4" strokeWidth={2.5} />
                            </button>
                        </div>
                        <FolderNav variant="list" {...nav} />

                        {recent.length > 0 && (
                            <section className="mt-6">
                                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{t('Recent')}</h2>
                                <nav className="space-y-0.5" aria-label={t('Recent')}>
                                    {recent.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/notes/${item.id}`}
                                            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                                        >
                                            <Icon name="clock" className="h-4 w-4 shrink-0 text-slate-400" />
                                            <span className="truncate">{item.title}</span>
                                        </Link>
                                    ))}
                                </nav>
                            </section>
                        )}
                    </div>
                </aside>

                {/* ===== Съдържание ===== */}
                <div className="min-w-0">
                    <FolderNav variant="chips" {...nav} />

                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">{title}</h1>
                            <p className="mt-1 text-sm text-slate-500">
                                {notes.length === 1 ? t(':count note', { count: 1 }) : t(':count notes', { count: notes.length })}
                            </p>
                        </div>

                        <Link
                            href="/notes/create"
                            data={/^\d+$/.test(filters.folder) ? { folder: filters.folder } : {}}
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                        >
                            <Icon name="plus" className="h-4 w-4" strokeWidth={2.5} />
                            {t('New')}
                        </Link>

                        {filters.tag && (
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <span>{t('Tag:')}</span>
                                <button
                                    type="button"
                                    onClick={() => go({ tag: '' })}
                                    aria-label={t('Remove tag filter')}
                                    className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-200 dark:bg-brand-900 dark:text-brand-300 dark:hover:bg-brand-800"
                                >
                                    #{filters.tag}
                                    <Icon name="x" className="h-3.5 w-3.5" strokeWidth={2.5} />
                                </button>
                            </div>
                        )}
                    </div>

                    <FilterChips value={filters.type} onChange={(type) => go({ type })} />

                    {notes.length > 0 ? (
                        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {notes.map((note) => (
                                <NoteCard
                                    key={note.id}
                                    note={note}
                                    onTag={(tag) => go({ tag })}
                                    onDelete={(item) => setDialog({ kind: 'delete-note', item })}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600">
                                <Icon name="document" className="h-7 w-7" />
                            </div>
                            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
                                {totals.all > 0 ? t('No notes found') : t('No notes yet')}
                            </h2>
                            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                                {totals.all > 0 ? t('Try another word or change the filter.') : t('Create your first note to get started.')}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <PromptDialog
                open={dialog?.kind === 'new-folder' || dialog?.kind === 'rename-folder'}
                title={dialog?.kind === 'rename-folder' ? t('Rename folder') : t('New folder')}
                label={t('Folder name')}
                placeholder={t('e.g. Work')}
                initialValue={dialog?.item?.name ?? ''}
                confirmText={dialog?.kind === 'rename-folder' ? t('Save') : t('Create')}
                error={folderForm.errors.name}
                processing={folderForm.processing}
                onSubmit={saveFolder}
                onClose={close}
            />

            <ConfirmDialog
                open={dialog?.kind === 'delete-folder'}
                title={t('Delete folder')}
                message={t('Delete ":name"? The notes will stay, but without a folder.', { name: dialog?.item?.name })}
                confirmText={t('Delete')}
                danger
                onConfirm={deleteFolder}
                onClose={close}
            />

            <ConfirmDialog
                open={dialog?.kind === 'delete-note'}
                title={t('Delete note')}
                message={t('Are you sure you want to delete ":name"?', { name: dialog?.item?.title })}
                confirmText={t('Delete')}
                danger
                onConfirm={deleteNote}
                onClose={close}
            />
        </>
    );
}

Index.layout = (page) => <AppLayout>{page}</AppLayout>;
