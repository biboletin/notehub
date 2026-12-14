import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

// Всяка страница е отделен чънк, зареждан при нужда.
const pages = import.meta.glob('./pages/**/*.jsx');

createInertiaApp({
    resolve: async (name) => {
        const loader = pages[`./pages/${name}.jsx`];

        if (!loader) {
            throw new Error(`Страницата "${name}" не съществува (resources/js/pages/${name}.jsx).`);
        }

        return (await loader()).default;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
