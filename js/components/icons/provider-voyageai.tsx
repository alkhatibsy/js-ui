import type { SVGAttributes } from 'react';

export default function ProviderVoyageai(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M12 2L2 19h4l6-10.5L18 19h4L12 2zm0 6.5L8.5 17h7L12 8.5z" />
        </svg>
    );
}
