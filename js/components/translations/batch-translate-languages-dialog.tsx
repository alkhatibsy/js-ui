import { Button } from '@free/components/ui/button';
import { Checkbox } from '@free/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@free/components/ui/select';
import { Spinner } from '@free/components/ui/spinner';
import { apiGet, apiPost } from '@free/lib/api';
import { CheckCircle, CloseCircle, DangerCircle, Stars } from '@free/lib/icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAvailableProviders } from '@/hooks/use-available-providers';
import { PROVIDER_ICONS, providerLabel } from '@/lib/ai-providers';
import {
    batchStatus as batchStatusRoute,
    cancelBatch,
    estimateLanguage,
    translateLanguage,
} from '@/routes/ltu/ai';
import type { BatchStatusData } from '@/types/batch-status';

type Step = 'configure' | 'confirm' | 'running' | 'done';

interface LanguageInput {
    code: string;
    name: string;
}

interface LanguageEstimate {
    code: string;
    name: string;
    key_count: number;
    estimated_cost: number;
    provider: string;
}

interface LanguageBatch {
    code: string;
    name: string;
    batchId: string;
    status: BatchStatusData | null;
}

interface BatchTranslateLanguagesDialogProps {
    languages: LanguageInput[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onComplete: () => void;
}

export function BatchTranslateLanguagesDialog({
    languages,
    open,
    onOpenChange,
    onComplete,
}: BatchTranslateLanguagesDialogProps) {
    const [step, setStep] = useState<Step>('configure');
    const { availableProviders, selectedProvider, setSelectedProvider } =
        useAvailableProviders(open);
    const [includeContext, setIncludeContext] = useState(false);
    const [loading, setLoading] = useState(false);
    const [estimates, setEstimates] = useState<LanguageEstimate[]>([]);
    const [batches, setBatches] = useState<LanguageBatch[]>([]);
    const [error, setError] = useState('');
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const batchesRef = useRef<LanguageBatch[]>([]);

    useEffect(() => {
        if (!open) return;

        setStep('configure');
        setEstimates([]);
        setBatches([]);
        setError('');
        setLoading(false);
        setIncludeContext(false);
    }, [open]);

    useEffect(() => {
        return () => {
            if (pollRef.current) {
                clearInterval(pollRef.current);
            }
        };
    }, []);

    const handleEstimate = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const results = await Promise.all(
                languages.map(async (lang) => {
                    const data = await apiPost<{
                        key_count: number;
                        estimated_cost: number;
                        provider: string;
                    }>(estimateLanguage.url(), {
                        locale: lang.code,
                        provider: selectedProvider,
                    });
                    return { ...data, code: lang.code, name: lang.name };
                }),
            );
            setEstimates(results);
            setStep('confirm');
        } catch (e) {
            setError(
                e instanceof Error ? e.message : 'Failed to estimate cost.',
            );
        } finally {
            setLoading(false);
        }
    }, [languages, selectedProvider]);

    const handleStart = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const newBatches: LanguageBatch[] = [];
            for (const est of estimates) {
                if (est.key_count === 0) continue;
                const data = await apiPost<{ batch_id: string }>(
                    translateLanguage.url(),
                    {
                        locale: est.code,
                        provider: selectedProvider,
                        include_context: includeContext,
                    },
                );
                newBatches.push({
                    code: est.code,
                    name: est.name,
                    batchId: data.batch_id,
                    status: {
                        status: 'running',
                        progress: 0,
                        total: est.key_count,
                        translated: 0,
                        failed: 0,
                        failures: [],
                        error: null,
                    },
                });
            }

            if (newBatches.length === 0) {
                setError('No untranslated keys found for any language.');
                setLoading(false);
                return;
            }

            batchesRef.current = newBatches;
            setBatches(newBatches);
            setStep('running');

            const pollBatches = async () => {
                const current = batchesRef.current;
                const results = await Promise.allSettled(
                    current.map((b) =>
                        apiGet<BatchStatusData>(
                            batchStatusRoute.url(b.batchId),
                        ),
                    ),
                );
                const updated = current.map((b, i) => {
                    const result = results[i];
                    return result.status === 'fulfilled'
                        ? { ...b, status: result.value }
                        : b;
                });
                batchesRef.current = updated;
                setBatches(updated);

                const allDone = updated.every(
                    (b) =>
                        b.status &&
                        ['completed', 'cancelled', 'failed'].includes(
                            b.status.status,
                        ),
                );
                if (allDone) {
                    if (pollRef.current) {
                        clearInterval(pollRef.current);
                        pollRef.current = null;
                    }
                    setStep('done');
                }
            };

            pollBatches();
            pollRef.current = setInterval(pollBatches, 1000);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to start batch.');
        } finally {
            setLoading(false);
        }
    }, [estimates, selectedProvider, includeContext]);

    const handleCancel = useCallback(async () => {
        for (const b of batches) {
            try {
                await apiPost(cancelBatch.url(b.batchId), {});
            } catch {
                // ignore
            }
        }
    }, [batches]);

    const handleClose = useCallback(() => {
        if (step === 'running') return;
        if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
        }
        onOpenChange(false);
        if (step === 'done') {
            onComplete();
        }
    }, [step, onOpenChange, onComplete]);

    const totalKeys = estimates.reduce((sum, e) => sum + e.key_count, 0);
    const totalCost = estimates.reduce((sum, e) => sum + e.estimated_cost, 0);
    const totalProgress = batches.reduce(
        (sum, b) => sum + (b.status?.progress ?? 0),
        0,
    );
    const totalBatchKeys = batches.reduce(
        (sum, b) => sum + (b.status?.total ?? 0),
        0,
    );
    const progressPercent =
        totalBatchKeys > 0
            ? Math.round((totalProgress / totalBatchKeys) * 100)
            : 0;
    const totalTranslated = batches.reduce(
        (sum, b) => sum + (b.status?.translated ?? 0),
        0,
    );
    const totalFailed = batches.reduce(
        (sum, b) => sum + (b.status?.failed ?? 0),
        0,
    );

    return (
        <Dialog
            open={open}
            onOpenChange={(v) => {
                if (!v && step === 'running') return;
                handleClose();
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Stars className="size-5" />
                        AI Translate Languages
                    </DialogTitle>
                    <DialogDescription>
                        {step === 'configure' &&
                            `Translate all untranslated keys for ${languages.length} language${languages.length !== 1 ? 's' : ''}.`}
                        {step === 'confirm' && 'Review the estimated cost.'}
                        {step === 'running' && 'Translation in progress...'}
                        {step === 'done' && 'Translation complete.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {step === 'configure' && (
                        <>
                            <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800/50">
                                <span className="text-sm font-medium">
                                    {languages.map((l) => l.name).join(', ')}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Provider
                                </label>
                                <Select
                                    value={selectedProvider}
                                    onValueChange={setSelectedProvider}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select provider" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableProviders.map((p) => {
                                            const Icon = PROVIDER_ICONS[p];
                                            return (
                                                <SelectItem key={p} value={p}>
                                                    <span className="flex items-center gap-2">
                                                        {Icon && (
                                                            <Icon className="size-4" />
                                                        )}
                                                        {providerLabel(p)}
                                                    </span>
                                                </SelectItem>
                                            );
                                        })}
                                    </SelectContent>
                                </Select>
                            </div>

                            <label className="flex items-center gap-2">
                                <Checkbox
                                    checked={includeContext}
                                    onCheckedChange={(v) =>
                                        setIncludeContext(v === true)
                                    }
                                />
                                <span className="text-sm">
                                    Include context for better accuracy
                                </span>
                            </label>

                            {error && (
                                <p className="text-sm text-red-500">{error}</p>
                            )}

                            <Button
                                className="w-full"
                                onClick={handleEstimate}
                                disabled={loading || !selectedProvider}
                            >
                                {loading ? (
                                    <>
                                        <Spinner className="size-4" />
                                        Estimating...
                                    </>
                                ) : (
                                    'Estimate Cost'
                                )}
                            </Button>
                        </>
                    )}

                    {step === 'confirm' && (
                        <>
                            <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50">
                                {estimates.map((est) => (
                                    <div
                                        key={est.code}
                                        className="flex justify-between text-sm"
                                    >
                                        <span className="text-neutral-500 dark:text-neutral-400">
                                            {est.name}
                                        </span>
                                        <span className="font-medium">
                                            {est.key_count} keys &middot; $
                                            {est.estimated_cost.toFixed(4)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50">
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Total keys
                                    </span>
                                    <span className="font-medium">
                                        {totalKeys}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Provider
                                    </span>
                                    <span className="font-medium">
                                        {providerLabel(selectedProvider)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Estimated total cost
                                    </span>
                                    <span className="font-medium">
                                        ${totalCost.toFixed(4)}
                                    </span>
                                </div>
                            </div>

                            {error && (
                                <p className="text-sm text-red-500">{error}</p>
                            )}

                            <div className="grid grid-cols-5 gap-3">
                                <Button
                                    variant="outline"
                                    className="col-span-2"
                                    onClick={() => setStep('configure')}
                                    disabled={loading}
                                >
                                    Back
                                </Button>
                                <Button
                                    className="col-span-3"
                                    onClick={handleStart}
                                    disabled={loading || totalKeys === 0}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner className="size-4" />
                                            Starting...
                                        </>
                                    ) : (
                                        'Start Translation'
                                    )}
                                </Button>
                            </div>
                        </>
                    )}

                    {step === 'running' && (
                        <>
                            <div className="space-y-2">
                                <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                                    <div
                                        className="h-full rounded-full bg-primary transition-all duration-500"
                                        style={{
                                            width: `${progressPercent}%`,
                                        }}
                                    />
                                </div>
                                <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                                    Translating... {totalProgress} of{' '}
                                    {totalBatchKeys} keys across{' '}
                                    {batches.length} language
                                    {batches.length !== 1 ? 's' : ''}
                                </p>
                            </div>

                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={handleCancel}
                            >
                                Cancel Translation
                            </Button>
                        </>
                    )}

                    {step === 'done' && (
                        <>
                            <div className="flex flex-col items-center gap-2 py-2">
                                {totalFailed === 0 && (
                                    <CheckCircle className="size-10 text-green-500" />
                                )}
                                {totalFailed > 0 && totalTranslated > 0 && (
                                    <DangerCircle className="size-10 text-amber-500" />
                                )}
                                {totalTranslated === 0 && totalFailed > 0 && (
                                    <DangerCircle className="size-10 text-red-500" />
                                )}
                                {batches.every(
                                    (b) => b.status?.status === 'cancelled',
                                ) && (
                                    <CloseCircle className="size-10 text-neutral-400" />
                                )}
                                <p className="text-sm font-medium">
                                    {totalFailed === 0 &&
                                        !batches.every(
                                            (b) =>
                                                b.status?.status ===
                                                'cancelled',
                                        ) &&
                                        'Translation complete!'}
                                    {totalFailed > 0 &&
                                        totalTranslated > 0 &&
                                        'Translation completed with errors'}
                                    {totalTranslated === 0 &&
                                        totalFailed > 0 &&
                                        'Translation failed'}
                                    {batches.every(
                                        (b) => b.status?.status === 'cancelled',
                                    ) && 'Translation cancelled'}
                                </p>
                            </div>

                            <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50">
                                {batches.map((b) => (
                                    <div
                                        key={b.code}
                                        className="flex justify-between text-sm"
                                    >
                                        <span className="text-neutral-500 dark:text-neutral-400">
                                            {b.name}
                                        </span>
                                        <span className="font-medium">
                                            {b.status?.translated ?? 0}{' '}
                                            translated
                                            {(b.status?.failed ?? 0) > 0 && (
                                                <span className="text-red-600 dark:text-red-400">
                                                    {' '}
                                                    / {b.status?.failed} failed
                                                </span>
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <Button className="w-full" onClick={handleClose}>
                                Close
                            </Button>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
