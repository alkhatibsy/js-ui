import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import { Spinner } from '@free/components/ui/spinner';
import { apiPost } from '@free/lib/api';
import {
    CheckCircle,
    DangerCircle,
    DangerTriangle,
    MagicStick,
    Refresh,
    Shield,
} from '@free/lib/icons';
import { useState } from 'react';
import { useAvailableProviders } from '@/hooks/use-available-providers';
import { PROVIDER_ICONS, providerLabel } from '@/lib/ai-providers';
import { review } from '@/routes/ltu/ai';

interface ReviewIssue {
    key: string;
    severity: 'low' | 'medium' | 'high';
    description: string;
    suggestion: string;
}

interface AiReviewTabProps {
    translationKeyId: number;
    targetLocale: string;
    onApplySuggestion: (text: string) => void;
}

const SEVERITY_CONFIG = {
    high: {
        label: 'High',
        className:
            'border-red-200 bg-red-50/50 text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400',
        badgeClassName:
            'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        icon: DangerCircle,
    },
    medium: {
        label: 'Medium',
        className:
            'border-amber-200 bg-amber-50/50 text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/20 dark:text-amber-400',
        badgeClassName:
            'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        icon: DangerTriangle,
    },
    low: {
        label: 'Low',
        className:
            'border-blue-200 bg-blue-50/50 text-blue-700 dark:border-blue-900/30 dark:bg-blue-950/20 dark:text-blue-400',
        badgeClassName:
            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        icon: Shield,
    },
} as const;

export function AiReviewTab({
    translationKeyId,
    targetLocale,
    onApplySuggestion,
}: AiReviewTabProps) {
    const {
        availableProviders,
        selectedProvider: provider,
        setSelectedProvider: setProvider,
    } = useAvailableProviders();
    const [reviewing, setReviewing] = useState(false);
    const [issues, setIssues] = useState<ReviewIssue[] | null>(null);
    const [dismissed, setDismissed] = useState<Set<string>>(new Set());
    const [error, setError] = useState('');

    function handleReview(): void {
        setReviewing(true);
        setIssues(null);
        setDismissed(new Set());
        setError('');

        apiPost<{ issues: ReviewIssue[] }>(review.url(), {
            translation_key_ids: [translationKeyId],
            target_locale: targetLocale,
            provider: provider || undefined,
        })
            .then((data) => setIssues(data.issues ?? []))
            .catch((e) =>
                setError(e instanceof Error ? e.message : 'Review failed.'),
            )
            .finally(() => setReviewing(false));
    }

    function handleDismiss(key: string): void {
        setDismissed((prev) => new Set([...prev, key]));
    }

    const visibleIssues =
        issues?.filter((issue) => !dismissed.has(issue.key)) ?? [];

    return (
        <>
            {/* Provider toolbar */}
            <div className="shrink-0 border-b bg-muted/20">
                <div className="flex items-center gap-2 px-4 py-2">
                    {availableProviders.length > 0 && (
                        <div className="flex items-center gap-1">
                            {availableProviders.map((p) => {
                                const Icon = PROVIDER_ICONS[p] ?? MagicStick;
                                return (
                                    <Button
                                        key={p}
                                        variant={
                                            provider === p ? 'default' : 'ghost'
                                        }
                                        size="sm"
                                        className="h-7 gap-1 text-xs"
                                        onClick={() => setProvider(p)}
                                    >
                                        <Icon className="size-4" />
                                        {providerLabel(p)}
                                    </Button>
                                );
                            })}
                        </div>
                    )}
                    <div className="ml-auto">
                        <Button
                            size="sm"
                            className="h-7 gap-1.5"
                            onClick={handleReview}
                            disabled={
                                reviewing || availableProviders.length === 0
                            }
                        >
                            {reviewing ? (
                                <Spinner className="size-4" />
                            ) : (
                                <Shield className="size-4" />
                            )}
                            Review
                        </Button>
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                {reviewing && (
                    <div className="flex flex-1 flex-col items-center justify-center">
                        <Spinner className="mb-3 size-6 text-primary" />
                        <p className="text-sm text-muted-foreground">
                            Reviewing translation quality...
                        </p>
                    </div>
                )}

                {!reviewing && error && (
                    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-4 rounded-full bg-destructive/10 p-4">
                            <DangerCircle className="size-8 text-destructive" />
                        </div>
                        <p className="mb-1 text-base font-medium">
                            Review Failed
                        </p>
                        <p className="mb-4 max-w-md text-sm text-muted-foreground">
                            {error}
                        </p>
                        <Button
                            variant="outline"
                            onClick={handleReview}
                            className="gap-2"
                        >
                            <Refresh className="size-4" />
                            Try Again
                        </Button>
                    </div>
                )}

                {!reviewing &&
                    !error &&
                    issues !== null &&
                    visibleIssues.length === 0 && (
                        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                            <div className="mb-4 rounded-full bg-emerald-100/50 p-4 dark:bg-emerald-900/20">
                                <CheckCircle className="size-8 text-emerald-500" />
                            </div>
                            <p className="mb-1 text-base font-medium">
                                {dismissed.size > 0
                                    ? 'All issues resolved'
                                    : 'No issues found'}
                            </p>
                            <p className="max-w-md text-sm text-muted-foreground">
                                {dismissed.size > 0
                                    ? `${dismissed.size} issue${dismissed.size !== 1 ? 's' : ''} dismissed.`
                                    : 'The translation looks good! No quality issues were detected.'}
                            </p>
                        </div>
                    )}

                {!reviewing &&
                    !error &&
                    issues !== null &&
                    visibleIssues.length > 0 && (
                        <div className="space-y-2 p-3">
                            {issues.map((issue) => {
                                if (dismissed.has(issue.key)) return null;
                                const config = SEVERITY_CONFIG[issue.severity];
                                const SeverityIcon = config.icon;
                                return (
                                    <div
                                        key={issue.key}
                                        className={`rounded-md border px-3.5 py-2.5 ${config.className}`}
                                    >
                                        <div className="mb-1.5 flex items-center gap-1.5">
                                            <SeverityIcon className="size-4" />
                                            <Badge
                                                variant="secondary"
                                                className={`h-5 border-0 text-[11px] ${config.badgeClassName}`}
                                            >
                                                {config.label}
                                            </Badge>
                                        </div>
                                        <p className="text-sm font-medium text-foreground">
                                            {issue.description}
                                        </p>
                                        {issue.suggestion && (
                                            <div className="mt-2 rounded border border-neutral-200 bg-white/80 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900/50">
                                                <p className="mb-1 text-xs font-medium text-muted-foreground">
                                                    Suggestion
                                                </p>
                                                <p className="text-sm text-foreground">
                                                    {issue.suggestion}
                                                </p>
                                            </div>
                                        )}
                                        <div className="mt-2 flex items-center gap-2">
                                            {issue.suggestion && (
                                                <Button
                                                    size="sm"
                                                    className="h-6 gap-1 text-xs"
                                                    onClick={() =>
                                                        onApplySuggestion(
                                                            issue.suggestion,
                                                        )
                                                    }
                                                >
                                                    <CheckCircle className="size-3.5" />
                                                    Apply
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-6 text-xs"
                                                onClick={() =>
                                                    handleDismiss(issue.key)
                                                }
                                            >
                                                Dismiss
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                {!reviewing && !error && issues === null && (
                    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-4 rounded-full bg-muted/50 p-4">
                            <Shield className="size-8 text-muted-foreground/40" />
                        </div>
                        <p className="mb-1 text-base font-medium">
                            AI Quality Review
                        </p>
                        <p className="mb-6 max-w-md text-sm leading-relaxed text-muted-foreground">
                            Review your translation for quality issues like
                            unnatural phrasing, gender problems, pluralization
                            errors, and inconsistencies.
                        </p>
                        <Button
                            onClick={handleReview}
                            disabled={availableProviders.length === 0}
                            className="gap-2"
                        >
                            <Shield className="size-4" />
                            Review Translation
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
