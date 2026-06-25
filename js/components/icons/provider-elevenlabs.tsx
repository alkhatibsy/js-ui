import type { SVGAttributes } from 'react';

export default function ProviderElevenlabs(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M14 2h3v20h-3V2zm-4 0h3v20h-3V2z" fillRule="evenodd" />
        </svg>
    );
}
