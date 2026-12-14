import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { bracketMatching, indentOnInput } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { Compartment, EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view';
import { useEffect, useImperativeHandle, useRef } from 'react';

/**
 * Markdown редактор върху CodeMirror 6.
 * Чрез `ref`: wrap(before, after, placeholder), insert(text), focus(), measure().
 * `onShortcut('bold' | 'italic')` се вика при Ctrl/⌘+B и Ctrl/⌘+I.
 */
export default function MarkdownEditor({ ref, initialValue = '', dark, onChange, onShortcut, className = '' }) {
    const host = useRef(null);
    const view = useRef(null);
    const theme = useRef(new Compartment());
    const callbacks = useRef({ onChange, onShortcut });

    callbacks.current = { onChange, onShortcut };

    useEffect(() => {
        const shortcut = (kind) => () => {
            callbacks.current.onShortcut?.(kind);

            return true;
        };

        view.current = new EditorView({
            parent: host.current,
            state: EditorState.create({
                doc: initialValue,
                extensions: [
                    lineNumbers(),
                    highlightActiveLineGutter(),
                    highlightActiveLine(),
                    history(),
                    bracketMatching(),
                    indentOnInput(),
                    EditorView.lineWrapping,
                    keymap.of([
                        { key: 'Mod-b', run: shortcut('bold') },
                        { key: 'Mod-i', run: shortcut('italic') },
                        ...defaultKeymap,
                        ...historyKeymap,
                        indentWithTab,
                    ]),
                    markdown({ base: markdownLanguage, codeLanguages: languages }),
                    theme.current.of(dark ? oneDark : []),
                    EditorView.updateListener.of((update) => {
                        if (update.docChanged) callbacks.current.onChange?.(update.state.doc.toString());
                    }),
                ],
            }),
        });

        return () => view.current.destroy();
        // Редакторът се създава веднъж; началният текст и темата се подават само при създаване.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        view.current?.dispatch({ effects: theme.current.reconfigure(dark ? oneDark : []) });
    }, [dark]);

    useImperativeHandle(ref, () => ({
        wrap(before, after, placeholder) {
            const v = view.current;
            const { from, to } = v.state.selection.main;
            const selected = v.state.sliceDoc(from, to);
            const inner = selected || placeholder;
            const text = before + inner + after;

            v.dispatch({
                changes: { from, to, insert: text },
                // Без избран текст се маркира заместителят, за да се пише директно върху него.
                selection: selected
                    ? { anchor: from + text.length }
                    : { anchor: from + before.length, head: from + before.length + inner.length },
            });
            v.focus();
        },
        insert(text) {
            const v = view.current;
            const { from, to } = v.state.selection.main;

            v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
            v.focus();
        },
        focus: () => view.current?.focus(),
        measure: () => view.current?.requestMeasure(),
    }));

    return <div ref={host} className={`h-full w-full ${className}`} />;
}
