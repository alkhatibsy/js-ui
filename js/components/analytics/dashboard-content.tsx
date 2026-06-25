import { Badge } from '@free/components/ui/badge';
import { Flag } from '@free/components/ui/flag';
import { Separator } from '@free/components/ui/separator';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@free/components/ui/tooltip';
import { DangerTriangle } from '@free/lib/icons';
import { cn } from '@free/lib/utils';
import { usePage } from '@inertiajs/react';
import { formatDistanceToNow } from 'date-fns';
import { stale as staleRoute } from '@/routes/ltu/analytics';
import type { AnalyticsPageProps, MetricTab } from '@/types/analytics';
import { TAB_CONFIG } from '@/types/analytics';
import { CoverageChart } from './coverage-chart';
import { QualityChart } from './quality-chart';
import { ActivityBadge, EmptyCard, StatsCard } from './stats-card';
import { VelocityBadge, VelocityChart } from './velocity-chart';

export function DashboardContent({
    tab,
    setTab,
}: {
    tab: MetricTab;
    setTab: (tab: MetricTab) => void;
}) {
    const { data, summary } = usePage<AnalyticsPageProps>().props;

    if (!data || !summary) return null;

    const coverageData = data.coverage.filter((c) => !c.is_source);
    const totalStale = Object.values(data.stale_counts).reduce(
        (s, n) => s + n,
        0,
    );
    const avgQuality =
        data.quality_scores.length === 0
            ? 0
            : Math.round(
                  data.quality_scores.reduce((s, q) => s + q.score, 0) /
                      data.quality_scores.length,
              );

    const velocityChartData = data.velocity.labels.map((label, i) => {
        const point: Record<string, string | number> = { week: label };
        data.velocity.datasets.forEach((ds) => {
            point[ds.label] = ds.data[i] ?? 0;
        });
        return point;
    });

    const tabValues: Record<MetricTab, number> = {
        coverage: summary.overall_coverage,
        quality: avgQuality,
        velocity: data.velocity_summary.this_month,
    };

    const tabSuffixes: Record<MetricTab, string> = {
        coverage: '%',
        quality: '%',
        velocity: '',
    };

    return (
        <div className="mx-auto grid w-full max-w-screen-xl gap-5 px-4 py-6">
            {/* Chart section */}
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
                                <span className="text-lg font-semibold text-neutral-900 tabular-nums sm:text-2xl dark:text-neutral-100">
                                    {tabValues[id].toLocaleString()}
                                    {tabSuffixes[id]}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>

                <Separator />

                <div className="relative px-4 py-6 sm:px-6">
                    {tab === 'velocity' ? (
                        <VelocityChart
                            chartData={velocityChartData}
                            datasets={data.velocity.datasets}
                        />
                    ) : tab === 'quality' ? (
                        <QualityChart qualityScores={data.quality_scores} />
                    ) : (
                        <CoverageChart coverageData={coverageData} />
                    )}
                    {tab === 'velocity' && (
                        <div className="absolute top-3 right-4 sm:right-6">
                            <VelocityBadge summary={data.velocity_summary} />
                        </div>
                    )}
                </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Coverage by language */}
                <StatsCard title="Coverage by Language">
                    {coverageData.length === 0 ? (
                        <EmptyCard text="No languages added yet" />
                    ) : (
                        coverageData.map((item) => (
                            <div
                                key={item.language_id}
                                className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                            >
                                <Flag
                                    code={item.code}
                                    className="size-5 shrink-0"
                                />
                                <span className="w-20 shrink-0 truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                    {item.language_name}
                                </span>
                                <Badge
                                    variant="outline"
                                    className="shrink-0 font-mono text-xs"
                                >
                                    {item.code}
                                </Badge>
                                <div className="flex h-1.5 min-w-0 flex-1 rounded-full bg-neutral-100 dark:bg-neutral-800">
                                    <div
                                        className={cn(
                                            'h-full rounded-full transition-all duration-500',
                                            item.percentage >= 80
                                                ? 'bg-emerald-500'
                                                : item.percentage >= 50
                                                  ? 'bg-amber-500'
                                                  : 'bg-red-500',
                                        )}
                                        style={{ width: `${item.percentage}%` }}
                                    />
                                </div>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span className="w-10 shrink-0 text-right text-sm font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
                                            {item.percentage}%
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        {item.translated} of {item.total} keys
                                        translated
                                    </TooltipContent>
                                </Tooltip>
                            </div>
                        ))
                    )}
                </StatsCard>

                {/* Contributor leaderboard */}
                <StatsCard title="Top Contributors">
                    {data.leaderboard.length > 0 ? (
                        data.leaderboard.map((entry, rank) => {
                            const maxVal = Math.max(
                                ...data.leaderboard.map((e) => e.count),
                                1,
                            );
                            const initials = entry.name
                                .split(' ')
                                .map((w) => w[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase();
                            return (
                                <div
                                    key={entry.name}
                                    className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                                >
                                    <span className="w-5 shrink-0 text-center text-xs font-medium text-neutral-400 tabular-nums">
                                        {rank + 1}
                                    </span>
                                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                                        {initials}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                            {entry.name}
                                        </span>
                                        <div className="mt-1 flex h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800">
                                            <div
                                                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                                style={{
                                                    width: `${(entry.count / maxVal) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <span className="text-sm font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
                                            {entry.count.toLocaleString()}
                                        </span>
                                        {entry.last_active && (
                                            <p className="text-xs text-neutral-400">
                                                {formatDistanceToNow(
                                                    new Date(entry.last_active),
                                                    { addSuffix: true },
                                                )}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <EmptyCard text="No contributor data yet" />
                    )}
                </StatsCard>

                {/* Stale translations */}
                <StatsCard
                    title="Stale Translations"
                    badge={totalStale > 0 ? totalStale : undefined}
                    action={
                        totalStale > 0
                            ? { label: 'View all', href: staleRoute().url }
                            : undefined
                    }
                >
                    {totalStale > 0 ? (
                        coverageData
                            .filter(
                                (c) =>
                                    (data.stale_counts[c.language_id] ?? 0) > 0,
                            )
                            .map((c) => {
                                const staleCount =
                                    data.stale_counts[c.language_id] ?? 0;
                                const maxStale = Math.max(
                                    ...Object.values(data.stale_counts),
                                    1,
                                );
                                return (
                                    <div
                                        key={c.language_id}
                                        className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                                    >
                                        <Flag
                                            code={c.code}
                                            className="size-5 shrink-0"
                                        />
                                        <span className="w-20 shrink-0 truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                            {c.language_name}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="shrink-0 font-mono text-xs"
                                        >
                                            {c.code}
                                        </Badge>
                                        <div className="flex h-1.5 min-w-0 flex-1 rounded-full bg-neutral-100 dark:bg-neutral-800">
                                            <div
                                                className="h-full rounded-full bg-amber-500 transition-all duration-500"
                                                style={{
                                                    width: `${(staleCount / maxStale) * 100}%`,
                                                }}
                                            />
                                        </div>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <DangerTriangle className="size-3.5 text-amber-500" />
                                                    <span className="text-sm font-medium text-amber-600 tabular-nums dark:text-amber-400">
                                                        {staleCount}
                                                    </span>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                {staleCount} stale translation
                                                {staleCount !== 1
                                                    ? 's'
                                                    : ''}{' '}
                                                need review
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                );
                            })
                    ) : (
                        <EmptyCard text="All translations are up to date" />
                    )}
                </StatsCard>

                {/* Recent activity */}
                <StatsCard title="Recent Activity">
                    {data.activity_feed.length > 0 ? (
                        data.activity_feed.slice(0, 8).map((event, i) => (
                            <div
                                key={`${event.timestamp}-${i}`}
                                className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                            >
                                <ActivityBadge type={event.type} />
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                            {event.user}
                                        </span>
                                        <span className="text-sm text-neutral-500 dark:text-neutral-400">
                                            {event.action}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 truncate text-xs text-neutral-400">
                                        {event.description}
                                    </p>
                                </div>
                                <span className="shrink-0 text-xs text-neutral-400 tabular-nums">
                                    {formatDistanceToNow(
                                        new Date(event.timestamp),
                                        {
                                            addSuffix: true,
                                        },
                                    )}
                                </span>
                            </div>
                        ))
                    ) : (
                        <EmptyCard text="No recent activity" />
                    )}
                </StatsCard>
            </div>
        </div>
    );
}
