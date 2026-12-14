import { Head, usePage } from '@inertiajs/react';

/** Заглавие на страницата във формат "Заглавие · NoteHub". */
export default function PageHead({ title }) {
    const { appName } = usePage().props;

    return <Head title={`${title} · ${appName}`} />;
}
