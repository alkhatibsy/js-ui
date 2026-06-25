import type { ScanStats } from '@/types/hardcoded';

interface HardcodedStatsBarProps {
    stats: ScanStats;
}

export function HardcodedStatsBar({ stats }: HardcodedStatsBarProps) {
    const items = [
        {
            label: 'Total',
            value: stats.total,
            dot: 'bg-neutral-400 dark:bg-neutral-500',
            text: 'text-neutral-900 dark:text-neutral-100',
        },
        {
            label: 'Pending',
            value: stats.pending,
            dot: 'bg-amber-500',
            text: 'text-amber-600 dark:text-amber-400',
        },
        {
            label: 'Converted',
            value: stats.converted,
            dot: 'bg-green-500',
            text: 'text-green-600 dark:text-green-400',
        },
        {
            label: 'Ignored',
            value: stats.ignored,
            dot: 'bg-neutral-300 dark:bg-neutral-600',
            text: 'text-neutral-500 dark:text-neutral-400',
        },
    ];

    return (
        <div className="flex items-center divide-x divide-neutral-200 rounded-lg border border-neutral-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
            {items.map((item) => (
                <div
                    key={item.label}
                    className="flex flex-1 items-center gap-3 px-4 py-2.5"
                >
                    <span
                        className={`size-2 shrink-0 rounded-full ${item.dot}`}
                    />
                    <span className="text-sm text-neutral-500 dark:text-neutral-400">
                        {item.label}
                    </span>
                    <span
                        className={`ml-auto text-sm font-semibold tabular-nums ${item.text}`}
                    >
                        {item.value.toLocaleString()}
                    </span>
                </div>
            ))}
        </div>
    );
}
