import { Button } from '@free/components/ui/button';
import { Flag } from '@free/components/ui/flag';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@free/components/ui/select';
import { DownloadMinimalistic } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Deferred, Head, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { DashboardContent } from '@/components/analytics/dashboard-content';
import { DashboardSkeleton } from '@/components/analytics/dashboard-skeleton';
import AppLayout from '@/layouts/app-layout';
import { index, exportMethod } from '@/routes/ltu/analytics';
import { index as languagesIndex } from '@/routes/ltu/languages';
import type { AnalyticsPageProps, MetricTab } from '@/types/analytics';
import { DATE_PRESETS } from '@/types/analytics';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Analytics', href: index().url },
];

export default function AnalyticsIndex() {
    const { filters, languages } = usePage<AnalyticsPageProps>().props;
    const [tab, setTab] = useState<MetricTab>('coverage');
    const [languageId, setLanguageId] = useState(filters.language_id ?? '');
    const [datePreset, setDatePreset] = useState(() => {
        if (!filters.date_from) return '';
        const diff = Math.round(
            (Date.now() - new Date(filters.date_from).getTime()) /
                (1000 * 60 * 60 * 24),
        );
        return String(diff);
    });

    const applyFilters = useCallback(() => {
        const params: Record<string, string> = {};
        if (languageId) params.language_id = languageId;
        if (datePreset) {
            const days = parseInt(datePreset);
            const from = new Date();
            from.setDate(from.getDate() - days);
            params.date_from = from.toISOString().split('T')[0];
            params.date_to = new Date().toISOString().split('T')[0];
        }
        router.get(index().url, params, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [languageId, datePreset]);

    const resetFilters = useCallback(() => {
        setLanguageId('');
        setDatePreset('');
        router.get(
            index().url,
            {},
            { preserveState: true, preserveScroll: true },
        );
    }, []);

    const handleExport = useCallback(() => {
        const params: Record<string, string> = {};
        if (filters.language_id) params.language_id = filters.language_id;
        if (filters.date_from) params.date_from = filters.date_from;
        if (filters.date_to) params.date_to = filters.date_to;
        window.location.href = exportMethod.url({ query: params });
    }, [filters]);

    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({ only: ['data', 'summary'] });
        }, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analytics" />

            <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto">
                {/* Sticky toolbar */}
                <div className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-950/80">
                    <div className="mx-auto flex max-w-screen-xl items-center justify-between gap-3 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={languageId}
                                onValueChange={(val) =>
                                    setLanguageId(val === '__all__' ? '' : val)
                                }
                            >
                                <SelectTrigger className="h-8 w-[200px]">
                                    <SelectValue placeholder="All languages" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__all__">
                                        All languages
                                    </SelectItem>
                                    {languages
                                        .filter((l) => !l.is_source)
                                        .map((l) => (
                                            <SelectItem
                                                key={l.id}
                                                value={String(l.id)}
                                            >
                                                <Flag
                                                    code={l.code}
                                                    className="size-4 shrink-0"
                                                />
                                                {l.name}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                            <Select
                                value={datePreset || '__all__'}
                                onValueChange={(val) =>
                                    setDatePreset(val === '__all__' ? '' : val)
                                }
                            >
                                <SelectTrigger className="h-8 w-[160px]">
                                    <SelectValue placeholder="All time" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DATE_PRESETS.map((p) => (
                                        <SelectItem
                                            key={p.value || '__all__'}
                                            value={p.value || '__all__'}
                                        >
                                            {p.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={applyFilters}
                            >
                                Apply
                            </Button>
                            {(languageId || datePreset) && (
                                <button
                                    onClick={resetFilters}
                                    className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExport}
                        >
                            <DownloadMinimalistic className="size-4" />
                            Export CSV
                        </Button>
                    </div>
                </div>

                {/* Content */}
                <Deferred
                    data={['data', 'summary']}
                    fallback={<DashboardSkeleton tab={tab} setTab={setTab} />}
                >
                    <DashboardContent tab={tab} setTab={setTab} />
                </Deferred>
            </div>
        </AppLayout>
    );
}
