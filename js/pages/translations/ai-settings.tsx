import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import { Flag } from '@free/components/ui/flag';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@free/components/ui/select';
import { Skeleton } from '@free/components/ui/skeleton';
import { Spinner } from '@free/components/ui/spinner';
import { apiGet, apiPost } from '@free/lib/api';
import {
    CheckCircle,
    DangerCircle,
    Languages,
    Refresh,
    Scanner,
} from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Deferred, Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import AppLayout from '@/layouts/app-layout';
import { PROVIDER_ICONS, providerLabel } from '@/lib/ai-providers';
import {
    saveSettings,
    scanContext,
    testConnection,
    usage as usageRoute,
} from '@/routes/ltu/ai';
import { index as aiSettingsIndex } from '@/routes/ltu/ai-settings';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { index as phrasesIndex } from '@/routes/ltu/phrases';

interface LanguageSetting {
    id: number;
    code: string;
    name: string;
    tone: string;
}

interface ProviderData {
    providers: string[];
    default: string;
}

interface SettingsData {
    languages: LanguageSetting[];
}

interface UsageData {
    period_days: number;
    total_requests: number;
    successful_requests: number;
    failed_requests: number;
    total_input_characters: number;
    total_output_characters: number;
    total_estimated_cost: number;
    by_provider: { provider: string; requests: number; cost: number }[];
}

interface PageProps {
    providers: ProviderData;
    settings: SettingsData;
    usage: UsageData;
    [key: string]: unknown;
}

const TONE_OPTIONS = [
    { value: 'formal', label: 'Formal' },
    { value: 'informal', label: 'Informal' },
    { value: 'casual', label: 'Casual' },
    { value: 'technical', label: 'Technical' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'neutral', label: 'Neutral' },
];

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'AI Settings', href: aiSettingsIndex().url },
];

export default function AiSettings() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="AI Settings" />

            <div className="flex h-[calc(100vh-(--spacing(16)))] w-full flex-col gap-4 p-4">
                {/* Providers */}
                <section className="flex min-h-28 shrink-0 flex-col rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                    <ProvidersHeader />
                    <div className="min-h-0 flex-1 overflow-y-auto p-4">
                        <Deferred
                            data="providers"
                            fallback={<ProvidersSkeleton />}
                        >
                            <ProvidersContent />
                        </Deferred>
                    </div>
                </section>

                {/* Language Tone */}
                <section className="flex h-[30vh] min-h-40 shrink-0 flex-col rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="shrink-0 border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
                        <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                            Language Tone
                        </h2>
                        <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                            Set the translation tone for each language
                        </p>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto p-4">
                        <Deferred data="settings" fallback={<ToneSkeleton />}>
                            <ToneContent />
                        </Deferred>
                    </div>
                </section>

                {/* Usage */}
                <section className="flex min-h-0 flex-1 flex-col rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                    <Deferred data="usage" fallback={<UsageFallback />}>
                        <UsageSection />
                    </Deferred>
                </section>
            </div>
        </AppLayout>
    );
}

function ProvidersHeader() {
    const [scanning, setScanning] = useState(false);

    function handleScanContext() {
        setScanning(true);
        apiPost<{ message?: string }>(scanContext.url(), {})
            .then((result) => {
                toast.success(result.message ?? 'Scan initiated');
            })
            .catch(() => {
                toast.error('Context scan failed');
            })
            .finally(() => setScanning(false));
    }

    return (
        <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
            <div>
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    Configured Providers
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    AI providers configured in your application. Scan your
                    codebase to detect where translation keys are used.
                </p>
            </div>
            <Button size="sm" onClick={handleScanContext} disabled={scanning}>
                <Scanner className="size-4" />
                {scanning ? 'Scanning...' : 'Scan Key Usages'}
            </Button>
        </div>
    );
}

function ProvidersContent() {
    const { providers: providerData } = usePage<PageProps>().props;
    const [testingProvider, setTestingProvider] = useState<string | null>(null);
    const [testResults, setTestResults] = useState<
        Record<string, { success: boolean; message: string }>
    >({});

    function handleTestConnection(provider: string) {
        setTestingProvider(provider);
        apiPost<{ success: boolean; message: string }>(testConnection.url(), {
            provider,
        })
            .then((result) => {
                setTestResults((prev) => ({ ...prev, [provider]: result }));
                if (result.success) {
                    toast.success(
                        `${providerLabel(provider)} connection successful`,
                    );
                } else {
                    toast.error(
                        `${providerLabel(provider)}: ${result.message}`,
                    );
                }
            })
            .catch(() => {
                setTestResults((prev) => ({
                    ...prev,
                    [provider]: {
                        success: false,
                        message: 'Connection failed',
                    },
                }));
                toast.error(`${providerLabel(provider)} connection failed`);
            })
            .finally(() => setTestingProvider(null));
    }

    if (providerData.providers.length === 0) {
        return (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No AI providers configured. Add provider API keys to your
                environment.
            </p>
        );
    }

    return (
        <div className="flex flex-wrap gap-3">
            {providerData.providers.map((provider) => {
                const Icon = PROVIDER_ICONS[provider];
                const result = testResults[provider];
                return (
                    <div
                        key={provider}
                        className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 dark:border-neutral-700"
                    >
                        {Icon && <Icon className="size-5" />}
                        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                            {providerLabel(provider)}
                        </span>
                        {provider === providerData.default && (
                            <Badge variant="secondary" className="text-xs">
                                Default
                            </Badge>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestConnection(provider)}
                            disabled={testingProvider === provider}
                        >
                            {testingProvider === provider ? (
                                <Spinner className="size-3.5" />
                            ) : result?.success ? (
                                <CheckCircle className="size-3.5 text-green-500" />
                            ) : result?.success === false ? (
                                <DangerCircle className="size-3.5 text-red-500" />
                            ) : (
                                <Refresh className="size-3.5" />
                            )}
                            Test
                        </Button>
                    </div>
                );
            })}
        </div>
    );
}

function ToneContent() {
    const { settings: settingsData } = usePage<PageProps>().props;
    const [savingTone, setSavingTone] = useState<number | null>(null);
    const [languages, setLanguages] = useState<LanguageSetting[]>(
        settingsData.languages,
    );

    function handleToneChange(languageId: number, tone: string) {
        setSavingTone(languageId);
        const lang = languages.find((l) => l.id === languageId);
        apiPost(saveSettings.url(), { language_id: languageId, tone })
            .then(() => {
                setLanguages((prev) =>
                    prev.map((l) => (l.id === languageId ? { ...l, tone } : l)),
                );
                toast.success(
                    `${lang?.name ?? 'Language'} tone updated to ${tone}`,
                );
            })
            .catch(() => {
                toast.error(
                    `Failed to update tone for ${lang?.name ?? 'language'}`,
                );
            })
            .finally(() => setSavingTone(null));
    }

    if (languages.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <Languages className="size-5 text-neutral-400 dark:text-neutral-500" />
                </div>
                <p className="mt-3 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    No languages yet
                </p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Add languages to configure their translation tone.
                </p>
                <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => router.visit(languagesIndex().url)}
                >
                    Add Language
                </Button>
            </div>
        );
    }

    return (
        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {languages.map((lang) => (
                <div
                    key={lang.id}
                    className="flex cursor-pointer items-center justify-between rounded-md px-2 py-2.5 transition-colors first:pt-0 last:pb-0 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    onClick={() =>
                        router.visit(phrasesIndex.url({ language: lang.id }))
                    }
                >
                    <div className="flex items-center gap-2.5">
                        <Flag code={lang.code} className="size-5 shrink-0" />
                        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                            {lang.name}
                        </span>
                        <Badge
                            variant="outline"
                            className="shrink-0 font-mono text-xs"
                        >
                            {lang.code}
                        </Badge>
                    </div>
                    <div
                        role="presentation"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Select
                            value={lang.tone || 'neutral'}
                            onValueChange={(value) =>
                                handleToneChange(lang.id, value)
                            }
                            disabled={savingTone === lang.id}
                        >
                            <SelectTrigger className="w-36">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {TONE_OPTIONS.map((tone) => (
                                    <SelectItem
                                        key={tone.value}
                                        value={tone.value}
                                    >
                                        {tone.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            ))}
        </div>
    );
}

function UsageSection() {
    const { usage: initialUsage } = usePage<PageProps>().props;
    const [usageData, setUsageData] = useState<UsageData>(initialUsage);
    const [usagePeriod, setUsagePeriod] = useState(30);
    const [loading, setLoading] = useState(false);

    function fetchUsage(days: number) {
        setUsagePeriod(days);
        setLoading(true);
        apiGet<UsageData>(usageRoute.url({ query: { days } }))
            .then(setUsageData)
            .finally(() => setLoading(false));
    }

    return (
        <>
            <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
                <div>
                    <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        Usage
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        AI translation usage and estimated costs
                    </p>
                </div>
                <div className="flex items-center gap-1.5">
                    {[7, 30, 90].map((days) => (
                        <Button
                            key={days}
                            variant={
                                usagePeriod === days ? 'default' : 'outline'
                            }
                            size="sm"
                            onClick={() => fetchUsage(days)}
                            disabled={loading}
                        >
                            {days}d
                        </Button>
                    ))}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => fetchUsage(usagePeriod)}
                        disabled={loading}
                    >
                        <Refresh className="size-4" />
                    </Button>
                </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
                {loading ? (
                    <UsageSkeleton />
                ) : (
                    <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                            <StatCard
                                label="Total Requests"
                                value={usageData.total_requests.toLocaleString()}
                            />
                            <StatCard
                                label="Characters Processed"
                                value={(
                                    usageData.total_input_characters +
                                    usageData.total_output_characters
                                ).toLocaleString()}
                            />
                            <StatCard
                                label="Estimated Cost"
                                value={`$${Number(usageData.total_estimated_cost).toFixed(2)}`}
                            />
                        </div>

                        {usageData.by_provider.length > 0 && (
                            <div>
                                <h3 className="mb-2 text-xs font-medium text-neutral-500 uppercase dark:text-neutral-400">
                                    By Provider
                                </h3>
                                <div className="divide-y divide-neutral-100 rounded-md border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                                    {usageData.by_provider.map((entry) => {
                                        const Icon =
                                            PROVIDER_ICONS[entry.provider];
                                        return (
                                            <div
                                                key={entry.provider}
                                                className="flex items-center justify-between px-4 py-2"
                                            >
                                                <div className="flex items-center gap-2">
                                                    {Icon && (
                                                        <Icon className="size-4" />
                                                    )}
                                                    <span className="text-sm text-neutral-900 dark:text-neutral-100">
                                                        {providerLabel(
                                                            entry.provider,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-sm text-neutral-500 tabular-nums dark:text-neutral-400">
                                                        {entry.requests.toLocaleString()}{' '}
                                                        requests
                                                    </span>
                                                    <span className="text-sm font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
                                                        $
                                                        {Number(
                                                            entry.cost,
                                                        ).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-md border border-neutral-200 px-4 py-3 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {label}
            </p>
            <p className="mt-1 text-lg font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
                {value}
            </p>
        </div>
    );
}

function UsageFallback() {
    return (
        <>
            <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
                <div>
                    <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        Usage
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        AI translation usage and estimated costs
                    </p>
                </div>
                <div className="flex items-center gap-1.5">
                    <Skeleton className="h-8 w-12 rounded-md" />
                    <Skeleton className="h-8 w-12 rounded-md" />
                    <Skeleton className="h-8 w-12 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <UsageSkeleton />
            </div>
        </>
    );
}

function ProvidersSkeleton() {
    return (
        <div className="flex gap-3">
            <Skeleton className="h-10 w-36 rounded-lg" />
            <Skeleton className="h-10 w-36 rounded-lg" />
            <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
    );
}

function ToneSkeleton() {
    return (
        <div className="space-y-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                    key={i}
                    className="flex items-center justify-between py-2.5"
                >
                    <div className="flex items-center gap-2.5">
                        <Skeleton className="size-5 rounded-full" />
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-5 w-10 rounded-md" />
                    </div>
                    <Skeleton className="h-9 w-36 rounded-md" />
                </div>
            ))}
        </div>
    );
}

function UsageSkeleton() {
    return (
        <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
                <div
                    key={i}
                    className="rounded-md border border-neutral-200 px-4 py-3 dark:border-neutral-800"
                >
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="mt-2 h-6 w-16" />
                </div>
            ))}
        </div>
    );
}
