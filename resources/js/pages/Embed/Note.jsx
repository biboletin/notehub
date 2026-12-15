import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Markdown from '../../components/Markdown';
import useDocumentLang from '../../lib/useDocumentLang';

/** Само съдържанието на бележката — за WebView в мобилното приложение (без хедър и навигация). */
export default function Note({ note }) {
    useDocumentLang();
    const [coverFailed, setCoverFailed] = useState(false);

    return (
        <div className="px-4 pb-10 pt-4">
            <Head>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            {note.cover && !coverFailed && (
                <img src={note.cover} alt="" onError={() => setCoverFailed(true)} className="mb-6 max-h-72 w-full rounded-2xl object-cover" />
            )}

            <Markdown source={note.content} />
        </div>
    );
}
