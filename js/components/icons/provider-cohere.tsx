import type { SVGAttributes } from 'react';

export default function ProviderCohere(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M9.533 9.953c1.932 0 6.058-.126 8.39-2.236 1.776-1.604 2.527-3.87 2.527-5.715 0-.872-.41-2.002-2.191-2.002H9.174C4.37 0 .45 3.838.45 8.571S4.37 17.143.45 17.143v4.82C.45 23.145 1.51 24 2.693 24c3.089 0 8.076-.076 10.744-2.466 2.262-2.028 3.238-5.12 3.238-7.82 0-2.632-1.885-3.76-3.834-3.76H9.533z" />
        </svg>
    );
}
