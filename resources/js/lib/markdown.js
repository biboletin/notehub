import 'katex/dist/katex.min.css';

/* Всичко тежко (marked, DOMPurify, KaTeX, Prism, Mermaid) се зарежда лениво —
   само когато се показва Markdown. */

const escapeHtml = (text) =>
    String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ===================== Markdown → безопасен HTML ===================== */

let parserPromise;

function getParser() {
    parserPromise ??= (async () => {
        const [{ Marked }, { default: DOMPurify }, { default: katex }] = await Promise.all([
            import('marked'),
            import('dompurify'),
            import('katex'),
        ]);

        const marked = new Marked({ gfm: true, breaks: true });

        marked.use({
            renderer: {
                // Mermaid блоковете се оставят като заготовка и се рисуват в enhance().
                code({ text, lang }) {
                    const language = (lang || '').trim().split(/\s+/)[0].toLowerCase();

                    if (language !== 'mermaid') return false;

                    return `<pre class="mermaid-source" data-mermaid="true"><code class="language-mermaid">${escapeHtml(text)}</code></pre>`;
                },
            },
            extensions: [
                {
                    name: 'blockMath',
                    level: 'block',
                    start: (src) => src.match(/^\$\$/m)?.index,
                    tokenizer(src) {
                        const match = /^\$\$([\s\S]+?)\$\$/.exec(src);

                        if (match) return { type: 'blockMath', raw: match[0], text: match[1].trim() };
                    },
                    renderer: (token) =>
                        `<div class="katex-display">${katex.renderToString(token.text, { displayMode: true, throwOnError: false })}</div>`,
                },
                {
                    name: 'inlineMath',
                    level: 'inline',
                    start: (src) => src.match(/\$/)?.index,
                    tokenizer(src) {
                        const match = /^\$([^$\n]+?)\$/.exec(src);

                        if (match) return { type: 'inlineMath', raw: match[0], text: match[1].trim() };
                    },
                    renderer: (token) => katex.renderToString(token.text, { displayMode: false, throwOnError: false }),
                },
            ],
        });

        return { marked, DOMPurify };
    })();

    return parserPromise;
}

export async function renderMarkdown(source) {
    if (!source) return '';

    try {
        const { marked, DOMPurify } = await getParser();

        return DOMPurify.sanitize(marked.parse(source), { ADD_ATTR: ['target', 'rel'], ALLOW_DATA_ATTR: true });
    } catch (e) {
        console.error('[NoteHub] Markdown parse error:', e);

        return `<p>${escapeHtml(source).replace(/\n/g, '<br>')}</p>`;
    }
}

/* ===================== Prism (подсветка на код) ===================== */

// Само избрани езици: всеки е отделен чънк. Непознатите се показват като обикновен текст.
// markup, css, clike и javascript са част от ядрото на Prism.
const languageModules = import.meta.glob(
    '/node_modules/prismjs/components/prism-{markup-templating,typescript,jsx,tsx,python,bash,json,sql,php,java,go,rust,yaml,markdown,diff,scss,c,cpp,csharp,ruby,docker,nginx,powershell,kotlin,swift,graphql,toml,ini,lua,perl,r,regex,http,latex}.min.js',
);

let prismPromise;
const languageLoads = new Map();

function getPrism() {
    prismPromise ??= (async () => {
        const [{ default: Prism }, { default: components }] = await Promise.all([
            import('prismjs'),
            import('prismjs/components.json'),
        ]);

        window.Prism = Prism; // езиковите модули и плъгините очакват глобален Prism
        Prism.manual = true;
        await import('prismjs/plugins/line-numbers/prism-line-numbers');

        const aliases = new Map();
        for (const [id, def] of Object.entries(components.languages)) {
            if (id === 'meta') continue;
            aliases.set(id, id);
            [].concat(def.alias ?? []).forEach((alias) => aliases.set(alias, id));
        }

        return { Prism, components: components.languages, aliases };
    })();

    return prismPromise;
}

async function loadLanguage(id, ctx) {
    const { Prism, components } = ctx;

    if (Prism.languages[id]) return true;

    if (!languageLoads.has(id)) {
        languageLoads.set(
            id,
            (async () => {
                for (const dep of [].concat(components[id]?.require ?? [])) await loadLanguage(dep, ctx);

                const loader = languageModules[`/node_modules/prismjs/components/prism-${id}.min.js`];
                if (!loader) return false;

                await loader();

                return !!Prism.languages[id];
            })(),
        );
    }

    return languageLoads.get(id);
}

async function highlightCode(root, isCancelled) {
    const ctx = await getPrism();

    for (const code of root.querySelectorAll('pre:not([data-mermaid]) > code')) {
        if (isCancelled()) return;

        const pre = code.parentElement;
        const declared = /language-([\w+-]+)/.exec(code.className)?.[1]?.toLowerCase();
        const id = declared ? ctx.aliases.get(declared) : null;

        if (id) await loadLanguage(id, ctx);

        if (!declared || !ctx.Prism.languages[id]) {
            // Без познат език: показваме като обикновен текст (с номера на редовете, както в шаблона).
            code.className = 'language-plaintext';
        } else {
            code.className = `language-${id}`;
        }

        pre.classList.add('line-numbers');
        ctx.Prism.highlightElement(code);
    }
}

function addCopyButtons(root, labels) {
    for (const pre of root.querySelectorAll('pre:not([data-mermaid])')) {
        if (pre.querySelector('.code-copy-btn')) continue;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'code-copy-btn';
        button.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">' +
            '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg><span></span>';
        button.lastChild.textContent = labels.copy;

        button.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(pre.querySelector('code')?.textContent ?? '');
                button.lastChild.textContent = labels.copied;
                button.classList.add('is-copied');
                setTimeout(() => {
                    button.lastChild.textContent = labels.copy;
                    button.classList.remove('is-copied');
                }, 1400);
            } catch (e) {
                /* clipboard може да е недостъпен */
            }
        });

        pre.appendChild(button);
    }
}

/* ===================== Mermaid ===================== */

async function renderDiagrams(root, dark, isCancelled) {
    const blocks = root.querySelectorAll('pre[data-mermaid="true"]');
    if (!blocks.length) return;

    const { default: mermaid } = await import('mermaid');

    mermaid.initialize({
        startOnLoad: false,
        theme: dark ? 'dark' : 'default',
        securityLevel: 'strict', // бележките могат да се споделят, затова не позволяваме HTML в диаграмите
        fontFamily: 'Inter Variable, system-ui, sans-serif',
        flowchart: { curve: 'basis', useMaxWidth: true },
        sequence: { useMaxWidth: true },
    });

    let index = 0;

    for (const pre of blocks) {
        if (isCancelled()) return;

        const source = pre.querySelector('code')?.textContent ?? '';
        const wrapper = document.createElement('div');
        wrapper.className = 'mermaid-diagram';

        try {
            const { svg } = await mermaid.render(`mmd-${Date.now().toString(36)}-${index++}`, source);
            wrapper.innerHTML = svg;
        } catch (err) {
            const box = document.createElement('div');
            box.className = 'mermaid-error';
            box.textContent = err?.message ?? 'Mermaid error';
            wrapper.replaceChildren(box);
        }

        pre.replaceWith(wrapper);
    }
}

/**
 * Довършва вече вмъкнат HTML: подсветка на код, бутони "Копирай", диаграми.
 */
export async function enhance(root, { dark, labels, isCancelled = () => false }) {
    await Promise.all([
        highlightCode(root, isCancelled).then(() => !isCancelled() && addCopyButtons(root, labels)),
        renderDiagrams(root, dark, isCancelled),
    ]);
}
