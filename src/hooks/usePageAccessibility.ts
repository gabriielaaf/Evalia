import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function usePageAccessibility() {
    const { pathname } = useLocation();
    const mainRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const main = mainRef.current;

        if (!main) return;

        const heading = main.querySelector('h1');

        const title = heading?.textContent?.trim();

        document.title = title
            ? `${title} | Evalia`
            : 'Evalia';

        main.focus({ preventScroll: true });

        window.scrollTo({
            top: 0,
            behavior: 'instant',
        });
    }, [pathname]);

    return mainRef;
}