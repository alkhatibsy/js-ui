import type { SVGAttributes } from 'react';

export default function ProviderOpenrouter(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            {...props}
        >
            <path d="M4 4h7v2H6v5h5v2H6v5h5v2H4V4zm9 0h7v16h-7v-2h5v-5h-5v-2h5V6h-5V4z" />
        </svg>
    );
}
