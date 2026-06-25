import type { SVGAttributes } from 'react';

export default function ProviderMistral(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M3 3h4v4H3V3zm14 0h4v4h-4V3zM3 10h4v4H3v-4zm7 0h4v4h-4v-4zm7 0h4v4h-4v-4zM3 17h4v4H3v-4zm14 0h4v4h-4v-4zm-7 0h4v4h-4v-4zm-3.5-7h4v4h-4v-4zm7 0h4v4h-4v-4z" />
        </svg>
    );
}
