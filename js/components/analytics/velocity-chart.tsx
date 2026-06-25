import { GraphDown, GraphUp } from '@free/lib/icons';
import { cn } from '@free/lib/utils';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { VelocityData } from '@/types/analytics';
import { CHART_COLORS } from '@/types/analytics';

export function VelocityChart({
    chartData,
    datasets,
}: {
    chartData: Record<string, string | number>[];
    datasets: VelocityData['datasets'];
}) {
    if (datasets.length === 0 || chartData.length === 0) {
        return (
            <div className="flex h-56 items-center justify-center text-sm text-neutral-600 dark:text-neutral-400">
                No velocity data available
            </div>
        );
    }

    return (
        <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                        {datasets.map((ds, i) => (
                            <linearGradient
                                key={ds.language_id}
                                id={`velocity-${ds.language_id}`}
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor={
                                        CHART_COLORS[i % CHART_COLORS.length]
                                    }
                                    stopOpacity={0.1}
                                />
                                <stop
                                    offset="100%"
                                    stopColor={
                                        CHART_COLORS[i % CHART_COLORS.length]
                                    }
                                    stopOpacity={0}
                                />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid
                        stroke="#e5e5e5"
                        strokeDasharray="0"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="week"
                        tick={{ fontSize: 11, fill: '#737373' }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fontSize: 11, fill: '#737373' }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                    />
                    <RechartsTooltip
                        content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null;
                            return (
                                <div className="rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-800">
                                    <p className="border-b border-neutral-200 px-4 py-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:text-neutral-100">
                                        {label}
                                    </p>
                                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 px-4 py-2.5 text-sm">
                                        {payload.map((entry) => (
                                            <div
                                                key={entry.name}
                                                className="contents"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="h-2 w-2 rounded-sm opacity-50 shadow-[inset_0_0_0_1px_#0003]"
                                                        style={{
                                                            backgroundColor:
                                                                entry.color,
                                                        }}
                                                    />
                                                    <span className="text-neutral-600 dark:text-neutral-400">
                                                        {entry.name}
                                                    </span>
                                                </div>
                                                <span className="text-right font-medium text-neutral-900 dark:text-neutral-100">
                                                    {entry.value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }}
                    />
                    {datasets.map((ds, i) => (
                        <Area
                            key={ds.language_id}
                            type="monotone"
                            dataKey={ds.label}
                            stroke={CHART_COLORS[i % CHART_COLORS.length]}
                            strokeWidth={2}
                            strokeOpacity={0.8}
                            fill={`url(#velocity-${ds.language_id})`}
                        />
                    ))}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export function VelocityBadge({
    summary,
}: {
    summary: {
        this_month: number;
        last_month: number;
        change_percentage: number;
    };
}) {
    const isUp = summary.change_percentage > 0;
    const isDown = summary.change_percentage < 0;

    if (!isUp && !isDown) return null;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium',
                isUp
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                    : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400',
            )}
        >
            {isUp ? (
                <GraphUp className="size-3" />
            ) : (
                <GraphDown className="size-3" />
            )}
            {Math.abs(summary.change_percentage)}% vs last month
        </span>
    );
}
