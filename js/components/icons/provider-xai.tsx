import type { SVGAttributes } from 'react';

export default function ProviderXai(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M3.005 3L10.579 12 3 21h2.58l5.672-6.737L16.918 21h4.077L13.404 12 21 3h-2.58l-5.676 6.744L7.082 3H3.005zM7.696 4.5h1.95l8.658 15h-1.95l-8.658-15z" />
        </svg>
    );
}
