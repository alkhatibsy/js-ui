import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@free/components/ui/card';
import { DangerTriangle } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, router, usePage } from '@inertiajs/react';
import { formatDistanceToNow } from 'date-fns';
import { useCallback, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import {
    index as analyticsIndex,
    stale as staleRoute,
} from '@/routes/ltu/analytics';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { edit as phraseEdit } from '@/routes/ltu/phrases';

interface StaleTranslation {
    id: number;
    key: string;
    group: string;
    language: string;
    language_id: number;
    stale_value: string | null;
    source_value: string | null;
    source_updated_at: string | null;
    translation_updated_at: string;
    days_stale: number;
}

interface FilterLanguage {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    stale: StaleTranslation[];
    languages: FilterLanguage[];
    filters: { language_id?: string };
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Analytics', href: analyticsIndex().url },
    { title: 'Stale Translations', href: staleRoute().url },
];

export default function StaleTranslations() {
    const { stale, languages, filters } = usePage<PageProps>().props;
    const [languageId, setLanguageId] = useState(filters.language_id ?? '');

    const applyFilter = useCallback(() => {
        const params: Record<string, string> = {};
        if (languageId) params.language_id = languageId;
        router.get(staleRoute().url, params, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [languageId]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Stale Translations" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 overflow-y-auto p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                        Stale Translations
                    </h1>
                    <Badge variant="secondary">{stale.length} total</Badge>
                </div>

                {/* Filter */}
                <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-2.5 dark:border-neutral-800 dark:bg-neutral-900">
                    <label className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
                        Language
                        <select
                            value={languageId}
                            onChange={(e) => setLanguageId(e.target.value)}
                            className="rounded-md border border-neutral-200 bg-transparent px-2 py-1 text-sm text-neutral-900 dark:border-neutral-700 dark:text-neutral-100"
                        >
                            <option value="">All languages</option>
                            {languages.map((l) => (
                                <option key={l.id} value={l.id}>
                                    {l.name} ({l.code})
                                </option>
                            ))}
                        </select>
                    </label>
                    <Button size="sm" onClick={applyFilter}>
                        Apply
                    </Button>
                </div>

                {stale.length > 0 ? (
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <DangerTriangle className="size-4 text-amber-500" />
                                Translations where the source was updated after
                                the target
                            </CardTitle>
                            <CardDescription>
                                Review these translations to ensure they reflect
                                the latest source text.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                                {stale.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-4 py-3"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                                    {item.key}
                                                </span>
                                                <Badge variant="outline">
                                                    {item.language}
                                                </Badge>
                                            </div>
                                            <div className="mt-1 flex items-center gap-3 text-xs text-neutral-400">
                                                <span>Group: {item.group}</span>
                                                <span>
                                                    Stale for {item.days_stale}{' '}
                                                    day
                                                    {item.days_stale !== 1
                                                        ? 's'
                                                        : ''}
                                                </span>
                                                {item.source_updated_at && (
                                                    <span>
                                                        Source updated{' '}
                                                        {formatDistanceToNow(
                                                            new Date(
                                                                item.source_updated_at,
                                                            ),
                                                            {
                                                                addSuffix: true,
                                                            },
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                router.visit(
                                                    phraseEdit.url({
                                                        language:
                                                            item.language_id,
                                                        translationKey: item.id,
                                                    }),
                                                )
                                            }
                                        >
                                            View
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                        <div className="flex max-w-sm flex-col items-center justify-center text-pretty">
                            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950">
                                <DangerTriangle className="size-6 text-emerald-500" />
                            </div>
                            <span className="text-base font-medium text-neutral-900 dark:text-neutral-100">
                                No stale translations
                            </span>
                            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                                All translations are up to date with their
                                source text.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
