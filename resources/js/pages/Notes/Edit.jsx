import { Link, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import Button from '../../components/Button';
import CoverUpload from '../../components/CoverUpload';
import Markdown from '../../components/Markdown';
import MarkdownEditor from '../../components/MarkdownEditor';
import PageHead from '../../components/PageHead';
import TagInput from '../../components/TagInput';
import AppLayout from '../../layouts/AppLayout';
import { useT } from '../../lib/i18n';
import { useTheme } from '../../lib/theme';
import { uploadImage } from '../../lib/upload';
import useDebouncedValue from '../../lib/useDebouncedValue';

const VIEWS = [
    ['edit', 'Editor'],
    ['split', 'Split'],
    ['preview', 'Preview'],
];

export default function Edit({ note, folders, preselectedFolder }) {
    const t = useT();
    const [theme] = useTheme();
    const editor = useRef(null);
    const imageInput = useRef(null);

    const form = useForm({
        title: note?.title ?? '',
        content: note?.content ?? '',
        cover_image: note?.cover ?? '',
        folder_id: note?.folder_id ?? preselectedFolder ?? '',
        tags: note?.tags ?? [],
    });

    const [view, setView] = useState(() => (typeof window !== 'undefined' && window.innerWidth >= 768 ? 'split' : 'edit'));
    const [imageError, setImageError] = useState('');
    const preview = useDebouncedValue(form.data.content, 300);

    const words = form.data.content.trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 200));

    const save = () => {
        if (form.processing) return;

        form.transform((data) => ({ ...data, folder_id: data.folder_id || null, cover_image: data.cover_image || null }));

        if (note) form.put(`/notes/${note.id}`);
        else form.post('/notes');
    };

    // --- Незапазени промени: навигация (GET) и затваряне на раздела; Ctrl/⌘+S записва ---
    const dirty = form.isDirty && (form.data.title.trim() !== '' || form.data.content.trim() !== '');
    const live = useRef({ dirty, save, message: t('Unsaved changes will be lost. Leave this page?') });
    live.current = { dirty, save, message: t('Unsaved changes will be lost. Leave this page?') };

    useEffect(() => {
        const offBefore = router.on('before', (event) => {
            if (event.detail.visit.method !== 'get' || !live.current.dirty) return;

            return window.confirm(live.current.message);
        });

        const onBeforeUnload = (e) => {
            if (live.current.dirty) e.preventDefault();
        };

        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                live.current.save();
            }
        };

        window.addEventListener('beforeunload', onBeforeUnload);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            offBefore();
            window.removeEventListener('beforeunload', onBeforeUnload);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => editor.current?.measure(), 50);

        return () => clearTimeout(timer);
    }, [view]);

    // --- Лента с инструменти ---
    const tools = [
        ['bold', 'Bold (Ctrl+B)', <b key="b">B</b>, (ed) => ed.wrap('**', '**', t('bold'))],
        ['italic', 'Italic (Ctrl+I)', <i key="i">I</i>, (ed) => ed.wrap('*', '*', t('italic'))],
        ['h2', 'Heading 2', 'H2', (ed) => ed.insert(`\n## ${t('Heading')}\n`)],
        ['ul', 'List', '•', (ed) => ed.insert(`\n- ${t('item')}\n- ${t('item')}\n`)],
        ['quote', 'Quote', '❝', (ed) => ed.insert(`\n> ${t('quote')}\n`)],
        null,
        ['code', 'Inline code', '`·`', (ed) => ed.wrap('`', '`', t('code'))],
        ['pre', 'Code block', '{ }', (ed) => ed.insert('```js\n// code\n```\n')],
        ['link', 'Link', '🔗', (ed) => ed.wrap('[', '](https://)', t('text'))],
        ['image', 'Image', '🖼', () => imageInput.current?.click()],
        ['mermaid', 'Mermaid diagram', '◇', (ed) => ed.insert('```mermaid\ngraph TD;\n  A-->B;\n```\n')],
        ['math', 'Formula (KaTeX)', 'Σ', (ed) => ed.wrap('$', '$', 'E = mc^2')],
    ];

    const insertImage = async (file) => {
        if (!file) return;

        setImageError('');

        try {
            const url = await uploadImage(file);

            editor.current?.insert(`\n![${file.name}](${url})\n`);
        } catch (e) {
            setImageError(e.message);
        }
    };

    const showEditor = view !== 'preview';
    const showPreview = view !== 'edit';
    const contentError = form.errors.content;

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                save();
            }}
            noValidate
            className="mx-auto max-w-5xl"
        >
            <PageHead title={note ? t('Edit note') : t('New note')} />

            {/* Горна лента */}
            <div className="sticky top-[57px] z-30 -mx-4 mb-6 flex items-center gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 dark:border-slate-800 dark:bg-[#0b1020]/90">
                <Link
                    href={note ? `/notes/${note.id}` : '/notes'}
                    className="text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                    ← {t('Back')}
                </Link>
                <h1 className="text-sm font-medium text-slate-500">{note ? t('Edit note') : t('New note')}</h1>
                <div className="ml-auto w-32">
                    <Button loading={form.processing} className="py-2">
                        {form.processing ? t('Saving...') : t('Save')}
                    </Button>
                </div>
            </div>

            <CoverUpload
                value={form.data.cover_image}
                onChange={(url) => form.setData('cover_image', url)}
                error={form.errors.cover_image}
            />

            <input
                type="text"
                value={form.data.title}
                onChange={(e) => form.setData('title', e.target.value)}
                placeholder={t('Note title...')}
                aria-label={t('Note title...')}
                aria-invalid={!!form.errors.title || undefined}
                maxLength={255}
                autoFocus={!note}
                className="w-full rounded-xl border-0 bg-transparent px-0 py-2 text-3xl font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-0 sm:text-4xl dark:text-slate-50 dark:placeholder:text-slate-700"
            />
            {form.errors.title && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-300">
                    {form.errors.title}
                </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-2">
                <label htmlFor="folder" className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {t('Folder')}
                </label>
                <select
                    id="folder"
                    value={form.data.folder_id}
                    onChange={(e) => form.setData('folder_id', e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                    <option value="">{t('— No folder —')}</option>
                    {folders.map((folder) => (
                        <option key={folder.id} value={folder.id}>
                            {folder.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="mt-3">
                <TagInput
                    tags={form.data.tags}
                    onChange={(tags) => form.setData('tags', tags)}
                    error={form.errors.tags ?? Object.entries(form.errors).find(([key]) => key.startsWith('tags.'))?.[1]}
                />
            </div>

            {/* Инструменти и режим на изглед */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label={t('Formatting')}>
                    {tools.map((tool, index) =>
                        tool === null ? (
                            <span key={`sep-${index}`} className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />
                        ) : (
                            <button
                                key={tool[0]}
                                type="button"
                                title={t(tool[1])}
                                aria-label={t(tool[1])}
                                disabled={!showEditor}
                                onClick={() => tool[3](editor.current)}
                                className="min-w-8 rounded-lg px-1.5 py-1.5 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                            >
                                {tool[2]}
                            </button>
                        ),
                    )}
                    <input
                        ref={imageInput}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            insertImage(e.target.files[0]);
                            e.target.value = '';
                        }}
                    />
                </div>

                <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800" role="group" aria-label={t('View')}>
                    {VIEWS.map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setView(key)}
                            aria-pressed={view === key}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                                view === key
                                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-50'
                                    : 'text-slate-500'
                            }`}
                        >
                            {t(label)}
                        </button>
                    ))}
                </div>
            </div>

            {imageError && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-300">
                    {imageError}
                </p>
            )}

            <div
                className={`mt-3 overflow-hidden rounded-2xl border bg-white dark:bg-slate-900 ${
                    contentError ? 'border-red-400' : 'border-slate-200 dark:border-slate-800'
                }`}
            >
                <div className="flex h-[60vh] min-h-[400px] flex-col md:flex-row">
                    <div className={`min-h-0 flex-1 overflow-hidden ${showEditor ? '' : 'hidden'}`}>
                        <MarkdownEditor
                            ref={editor}
                            initialValue={form.data.content}
                            dark={theme === 'dark'}
                            onChange={(value) => form.setData('content', value)}
                            onShortcut={(kind) =>
                                kind === 'bold'
                                    ? editor.current?.wrap('**', '**', t('bold'))
                                    : editor.current?.wrap('*', '*', t('italic'))
                            }
                        />
                    </div>
                    {showPreview && (
                        <div className="min-h-0 flex-1 overflow-y-auto border-t border-slate-100 p-6 md:border-l md:border-t-0 dark:border-slate-800">
                            <Markdown source={preview} />
                        </div>
                    )}
                </div>
            </div>
            {contentError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-300">
                    {contentError}
                </p>
            )}

            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>{t(':words words · :chars characters · :min min', { words, chars: form.data.content.length, min: minutes })}</span>
                <span>Markdown · CodeMirror · KaTeX · Mermaid</span>
            </div>
        </form>
    );
}

Edit.layout = (page) => <AppLayout>{page}</AppLayout>;
