import { Separator } from '@free/components/ui/separator';
import { Skeleton } from '@free/components/ui/skeleton';
import { cn } from '@free/lib/utils';
import type { MetricTab } from '@/types/analytics';
import { TAB_CONFIG } from '@/types/analytics';
import { StatsCardSkeleton } from './stats-card';

export function DashboardSkeleton({
    tab,
    setTab,
}: {
    tab: MetricTab;
    setTab: (tab: MetricTab) => void;
}) {
    return (
        <div className="mx-auto grid w-full max-w-screen-xl gap-5 px-4 py-6">
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <div className="grid w-full grid-cols-3">
                    {TAB_CONFIG.map(({ id, label, colorClassName }) => (
                        <button
                            key={id}
                            onClick={() => setTab(id)}
                            className={cn(
                                'relative px-4 py-3 text-left transition-colors focus:outline-none sm:px-6 sm:py-4',
                                tab === id
                                    ? 'bg-neutral-50 dark:bg-neutral-800/50'
                                    : 'hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30',
                            )}
                        >
                            {tab === id && (
                                <div className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-neutral-900 dark:bg-white" />
                            )}
                            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                                <div
                                    className={cn(
                                        'size-1.5 rounded-full bg-current',
                                        colorClassName,
                                    )}
                                />
                                <span>{label}</span>
                            </div>
                            <div className="mt-0.5">
                                <Skeleton className="h-7 w-16" />
                            </div>
                        </button>
                    ))}
                </div>
                <Separator />
                <div className="px-4 py-6 sm:px-6">
                    <Skeleton className="h-56 w-full rounded-lg" />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <StatsCardSkeleton
                    title="Coverage by Language"
                    rows={5}
                    variant="language"
                />
                <StatsCardSkeleton
                    title="Top Contributors"
                    rows={5}
                    variant="contributor"
                />
                <StatsCardSkeleton
                    title="Stale Translations"
                    rows={4}
                    variant="language"
                />
                <StatsCardSkeleton
                    title="Recent Activity"
                    rows={5}
                    variant="activity"
                />
            </div>
        </div>
    );
}
