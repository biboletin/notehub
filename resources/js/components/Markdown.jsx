import { useEffect, useRef } from 'react';
import { useT } from '../lib/i18n';
import { enhance, renderMarkdown } from '../lib/markdown';
import { useTheme } from '../lib/theme';

/** Изобразява Markdown (код с подсветка, KaTeX формули, Mermaid диаграми). Диаграмите следват темата. */
export default function Markdown({ source }) {
    const t = useT();
    const [theme] = useTheme();
    const ref = useRef(null);
    const copy = t('Copy');
    const copied = t('Copied');

    useEffect(() => {
        let cancelled = false;

        (async () => {
            const html = await renderMarkdown(source);

            if (cancelled || !ref.current) return;

            ref.current.innerHTML = html;

            await enhance(ref.current, {
                dark: theme === 'dark',
                labels: { copy, copied },
                isCancelled: () => cancelled,
            });
        })();

        return () => {
            cancelled = true;
        };
    }, [source, theme, copy, copied]);

    return <div ref={ref} className="prose-content" />;
}
