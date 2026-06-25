import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { CoverageItem } from '@/types/analytics';

export function CoverageChart({
    coverageData,
}: {
    coverageData: CoverageItem[];
}) {
    const chartData = coverageData.map((c) => ({
        name: c.language_name,
        coverage: c.percentage,
    }));

    if (chartData.length === 0) {
        return (
            <div className="flex h-56 items-center justify-center text-sm text-neutral-600 dark:text-neutral-400">
                No coverage data available
            </div>
        );
    }

    return (
        <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient
                            id="coverageGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor="#3b82f6"
                                stopOpacity={0.15}
                            />
                            <stop
                                offset="100%"
                                stopColor="#3b82f6"
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="0"
                        stroke="#e5e5e5"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: '#737373' }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fontSize: 12, fill: '#737373' }}
                        axisLine={false}
                        tickLine={false}
                        domain={[0, 100]}
                        tickFormatter={(v) => `${v}%`}
                    />
                    <RechartsTooltip
                        content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const d = payload[0];
                            return (
                                <div className="rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-800">
                                    <p className="border-b border-neutral-200 px-4 py-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:text-neutral-100">
                                        {d.payload.name}
                                    </p>
                                    <div className="flex items-center gap-6 px-4 py-2.5 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="h-2 w-2 rounded-sm bg-blue-500 opacity-50 shadow-[inset_0_0_0_1px_#0003]" />
                                            <span className="text-neutral-600 dark:text-neutral-400">
                                                Coverage
                                            </span>
                                        </div>
                                        <span className="font-medium text-neutral-900 dark:text-neutral-100">
                                            {d.value}%
                                        </span>
                                    </div>
                                </div>
                            );
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="coverage"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        strokeOpacity={0.8}
                        fill="url(#coverageGradient)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
