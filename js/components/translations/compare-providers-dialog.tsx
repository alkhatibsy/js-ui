import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Spinner } from '@free/components/ui/spinner';
import { apiPost } from '@free/lib/api';
import { CheckCircle, DangerCircle, MagicStick, Revote } from '@free/lib/icons';
import { useEffect, useState } from 'react';
import { PROVIDER_ICONS, providerLabel } from '@/lib/ai-providers';
import { compare } from '@/routes/ltu/ai';

interface CompareResult {
    translation: string | null;
    confidence: number | null;
    success: boolean;
    error?: string;
}

interface CompareProvidersDialogProps {
    translationKeyId: number;
    targetLocale: string;
    providers: string[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onApply: (text: string) => void;
}

export function CompareProvidersDialog({
    translationKeyId,
    targetLocale,
    providers,
    open,
    onOpenChange,
    onApply,
}: CompareProvidersDialogProps) {
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<Record<string, CompareResult>>({});
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open || providers.length < 2) return;

        const controller = new AbortController();

        setLoading(true);
        setResults({});
        setError('');

        apiPost<{ results: Record<string, CompareResult> }>(
            compare.url(),
            {
                translation_key_id: translationKeyId,
                target_locale: targetLocale,
                providers,
            },
            { signal: controller.signal },
        )
            .then((data) => setResults(data.results))
            .catch((e) => {
                if (e instanceof DOMException && e.name === 'AbortError')
                    return;
                setError(e instanceof Error ? e.message : 'Comparison failed.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
        // Only fire when dialog opens; other deps are stable for dialog lifetime
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    function handleUse(text: string): void {
        onApply(text);
        onOpenChange(false);
    }

    const successResults = Object.entries(results).filter(
        ([, r]) => r.success && r.translation,
    );
    const failedResults = Object.entries(results).filter(([, r]) => !r.success);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Revote className="size-5" />
                        Compare Providers
                    </DialogTitle>
                    <DialogDescription>
                        Side-by-side translations from {providers.length}{' '}
                        providers.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3">
                    {loading && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Spinner className="mb-3 size-6 text-primary" />
                            <p className="text-sm text-muted-foreground">
                                Translating with {providers.length} providers...
                            </p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="flex flex-col items-center justify-center py-8">
                            <DangerCircle className="mb-2 size-8 text-destructive" />
                            <p className="text-sm text-muted-foreground">
                                {error}
                            </p>
                        </div>
                    )}

                    {!loading && !error && successResults.length > 0 && (
                        <div className="max-h-[60vh] space-y-3 overflow-y-auto">
                            {successResults.map(([provider, result]) => {
                                const Icon =
                                    PROVIDER_ICONS[provider] ?? MagicStick;
                                return (
                                    <div
                                        key={provider}
                                        className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800"
                                    >
                                        <div className="mb-2 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Icon className="size-4" />
                                                <span className="text-sm font-medium">
                                                    {providerLabel(provider)}
                                                </span>
                                                {result.confidence != null && (
                                                    <Badge
                                                        variant="outline"
                                                        className={`h-5 text-[11px] tabular-nums ${
                                                            result.confidence >=
                                                            0.9
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : result.confidence >=
                                                                    0.7
                                                                  ? 'text-amber-600 dark:text-amber-400'
                                                                  : 'text-muted-foreground'
                                                        }`}
                                                    >
                                                        {Math.round(
                                                            result.confidence *
                                                                100,
                                                        )}
                                                        %
                                                    </Badge>
                                                )}
                                            </div>
                                            <Button
                                                size="sm"
                                                className="h-7 gap-1 text-xs"
                                                onClick={() =>
                                                    handleUse(
                                                        result.translation!,
                                                    )
                                                }
                                            >
                                                <CheckCircle className="size-3.5" />
                                                Use This
                                            </Button>
                                        </div>
                                        <p className="text-sm leading-relaxed">
                                            {result.translation}
                                        </p>
                                    </div>
                                );
                            })}

                            {failedResults.length > 0 && (
                                <div className="space-y-2">
                                    {failedResults.map(([provider, result]) => {
                                        const Icon =
                                            PROVIDER_ICONS[provider] ??
                                            MagicStick;
                                        return (
                                            <div
                                                key={provider}
                                                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50/50 px-4 py-3 dark:border-red-900/30 dark:bg-red-950/20"
                                            >
                                                <Icon className="size-4 text-muted-foreground" />
                                                <span className="text-sm font-medium text-muted-foreground">
                                                    {providerLabel(provider)}
                                                </span>
                                                <span className="text-xs text-red-600 dark:text-red-400">
                                                    {result.error ?? 'Failed'}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
