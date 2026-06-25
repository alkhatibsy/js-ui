import { initializeAccentColor } from '@free/hooks/use-accent-color';
import { initializeTheme } from '@free/hooks/use-appearance';
import { createInertiaApp } from '@inertiajs/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import '../css/app.css';

const appName = 'Translations';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => {
        const proPages = import.meta.glob('./pages/**/*.tsx', { eager: true });
        const freePages = import.meta.glob(
            '../../../laravel-translations/resources/js/pages/**/*.tsx',
            { eager: true },
        );
        return (
            proPages[`./pages/${name}.tsx`] ??
            freePages[
                `../../../laravel-translations/resources/js/pages/${name}.tsx`
            ]
        );
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <App {...props} />
                <Toaster position="bottom-right" />
            </StrictMode>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

initializeTheme();
initializeAccentColor();
