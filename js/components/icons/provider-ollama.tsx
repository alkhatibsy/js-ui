import type { SVGAttributes } from 'react';

export default function ProviderOllama(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M12 2C8.686 2 6 4.686 6 8c0 1.636.655 3.118 1.716 4.2C6.07 13.39 5 15.321 5 17.5 5 20.538 7.462 23 10.5 23h3c3.038 0 5.5-2.462 5.5-5.5 0-2.179-1.07-4.11-2.716-5.3A5.968 5.968 0 0 0 18 8c0-3.314-2.686-6-6-6zm0 2c2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4 1.79-4 4-4zm-1.5 10h3c1.933 0 3.5 1.567 3.5 3.5S15.433 21 13.5 21h-3C8.567 21 7 19.433 7 17.5S8.567 14 10.5 14zM10 8a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
        </svg>
    );
}
