import proseCss from '../../css/prose.css?inline';
import { formatLongDate } from './format';
import { enhance, renderMarkdown } from './markdown';

const escapeHtml = (text) =>
    String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const slugify = (text) =>
    String(text || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '') || 'note';

function download(content, filename, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
        link.remove();
        URL.revokeObjectURL(url);
    }, 100);
}

export function exportMarkdown(note) {
    download(`# ${note.title}\n\n${note.content}\n`, `${slugify(note.title)}.md`, 'text/markdown');
}

/**
 * Самостоятелен HTML документ: съдържанието е вече изобразено (подсветка, диаграми като SVG).
 * Само стилът на формулите (KaTeX) се взима от CDN, защото е свързан с шрифтове.
 */
async function buildHtml(note, locale, labels) {
    const container = document.createElement('div');

    container.className = 'prose-content';
    container.style.cssText = 'position:absolute;left:-99999px;top:0;width:720px';
    container.innerHTML = await renderMarkdown(note.content);
    document.body.appendChild(container);

    let body;

    try {
        await enhance(container, { dark: false, labels });

        container.querySelectorAll('.code-copy-btn').forEach((button) => button.remove());
        // Относителните адреса на снимките (/storage/…) стават абсолютни, за да работят извън приложението.
        container.querySelectorAll('img[src]').forEach((img) => img.setAttribute('src', img.src));

        body = container.innerHTML;
    } finally {
        container.remove();
    }

    const { default: katex } = await import('katex');
    const katexCss = katex.version
        ? `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@${katex.version}/dist/katex.min.css">`
        : '';

    const cover = note.cover
        ? `<img src="${escapeHtml(new URL(note.cover, location.origin).href)}" alt="" style="max-width:100%;border-radius:.75rem;margin:1.5rem 0">`
        : '';
    const tags = (note.tags ?? []).map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join(' ');

    return `<!DOCTYPE html>
<html lang="${escapeHtml(locale)}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(note.title)}</title>
${katexCss}
<style>
body{font-family:-apple-system,system-ui,'Segoe UI',sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#334155;line-height:1.75;font-size:17px}
h1.title{color:#0f172a;font-size:2rem;margin:0 0 .5rem}
.meta{color:#94a3b8;font-size:.85rem;margin-bottom:1rem}
.tag{display:inline-block;background:#eef2ff;color:#4338ca;padding:.15rem .55rem;border-radius:999px;font-size:.75rem;margin-right:.25rem}
@media print{body{margin:0;padding:1rem}}
${proseCss}
</style></head><body>
<h1 class="title">${escapeHtml(note.title)}</h1>
<div class="meta">${escapeHtml(formatLongDate(note.updated_at, locale))}${tags ? ` · ${tags}` : ''}</div>
${cover}
<div class="prose-content">${body}</div>
</body></html>`;
}

export async function exportHtml(note, locale, labels) {
    download(await buildHtml(note, locale, labels), `${slugify(note.title)}.html`, 'text/html');
}

/** Печат / запис като PDF през диалога на браузъра (в скрит iframe, без изскачащи прозорци). */
export async function printNote(note, locale, labels) {
    const html = await buildHtml(note, locale, labels);
    const frame = document.createElement('iframe');

    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    frame.srcdoc = html;
    frame.onload = async () => {
        const doc = frame.contentDocument;

        // Изчакваме шрифтовете на формулите (най-много 3 s).
        await Promise.race([doc.fonts?.ready, new Promise((resolve) => setTimeout(resolve, 3000))]);

        frame.contentWindow.focus();
        frame.contentWindow.print();
    };

    document.body.appendChild(frame);
    setTimeout(() => frame.remove(), 120000);
}
