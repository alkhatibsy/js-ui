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
    batchStatus,
    cancelBatch,
    estimateCost,
    translateBatch,
} from '@/routes/ltu/ai';
import type { BatchStatusData } from '@/types/batch-status';

type Step = 'configure' | 'confirm' | 'running' | 'done';

interface EstimateData {
    key_count: number;
    estimated_cost: number;
    provider: string;
}

interface BatchTranslateDialogProps {
    keyIds: number[];
    targetLocale: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onComplete: () => void;
}

export function BatchTranslateDialog({
    keyIds,
    targetLocale,
    open,
    onOpenChange,
    onComplete,
}: BatchTranslateDialogProps) {
    const [step, setStep] = useState<Step>('configure');
    const { availableProviders, selectedProvider, setSelectedProvider } =
        useAvailableProviders(open);
    const [includeContext, setIncludeContext] = useState(false);
    const [loading, setLoading] = useState(false);
    const [estimate, setEstimate] = useState<EstimateData | null>(null);
    const [batchId, setBatchId] = useState('');
    const [status, setStatus] = useState<BatchStatusData | null>(null);
    const [error, setError] = useState('');
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (!open) return;

        setStep('configure');
        setEstimate(null);
        setBatchId('');
        setStatus(null);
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
            const data = await apiPost<EstimateData>(estimateCost.url(), {
                key_ids: keyIds,
                target_locale: targetLocale,
                provider: selectedProvider,
            });
            setEstimate(data);
            setStep('confirm');
        } catch (e) {
            setError(
                e instanceof Error ? e.message : 'Failed to estimate cost.',
            );
        } finally {
            setLoading(false);
        }
    }, [keyIds, targetLocale, selectedProvider]);

    const handleStart = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await apiPost<{ batch_id: string }>(
                translateBatch.url(),
                {
                    key_ids: keyIds,
                    target_locale: targetLocale,
                    provider: selectedProvider,
                    include_context: includeContext,
                },
            );
            setBatchId(data.batch_id);
            setStatus({
                status: 'running',
                progress: 0,
                total: keyIds.length,
                translated: 0,
                failed: 0,
                failures: [],
                error: null,
            });
            setStep('running');

            const pollStatus = async () => {
                try {
                    const s = await apiGet<BatchStatusData>(
                        batchStatus.url(data.batch_id),
                    );
                    setStatus(s);
                    if (
                        ['completed', 'cancelled', 'failed'].includes(s.status)
                    ) {
                        if (pollRef.current) {
                            clearInterval(pollRef.current);
                            pollRef.current = null;
                        }
                        setStep('done');
                    }
                } catch {
                    // ignore polling errors
                }
            };

            pollStatus();
            pollRef.current = setInterval(pollStatus, 1000);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to start batch.');
        } finally {
            setLoading(false);
        }
    }, [keyIds, targetLocale, selectedProvider, includeContext]);

    const handleCancel = useCallback(async () => {
        if (!batchId) return;
        try {
            await apiPost(cancelBatch.url(batchId), {});
        } catch {
            // ignore
        }
    }, [batchId]);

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

    const progressPercent =
        status && status.total > 0
            ? Math.round((status.progress / status.total) * 100)
            : 0;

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
                        AI Translate
                    </DialogTitle>
                    <DialogDescription>
                        {step === 'configure' &&
                            `Translate ${keyIds.length} keys using AI.`}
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
                                    {keyIds.length} keys selected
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
                                    'Estimate Cost & Start'
                                )}
                            </Button>
                        </>
                    )}

                    {step === 'confirm' && estimate && (
                        <>
                            <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50">
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Keys to translate
                                    </span>
                                    <span className="font-medium">
                                        {estimate.key_count}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Provider
                                    </span>
                                    <span className="font-medium">
                                        {providerLabel(estimate.provider)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Estimated cost
                                    </span>
                                    <span className="font-medium">
                                        ${estimate.estimated_cost.toFixed(4)}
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
                                    disabled={loading}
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

                    {step === 'running' && status && (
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
                                    Translating... {status.progress} of{' '}
                                    {status.total} keys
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

                    {step === 'done' && status && (
                        <>
                            <div className="flex flex-col items-center gap-2 py-2">
                                {status.status === 'completed' &&
                                    status.failed === 0 && (
                                        <CheckCircle className="size-10 text-green-500" />
                                    )}
                                {status.status === 'completed' &&
                                    status.failed > 0 && (
                                        <DangerCircle className="size-10 text-amber-500" />
                                    )}
                                {status.status === 'cancelled' && (
                                    <CloseCircle className="size-10 text-neutral-400" />
                                )}
                                {status.status === 'failed' && (
                                    <DangerCircle className="size-10 text-red-500" />
                                )}
                                <p className="text-sm font-medium">
                                    {status.status === 'completed' &&
                                        status.failed === 0 &&
                                        'Translation complete!'}
                                    {status.status === 'completed' &&
                                        status.failed > 0 &&
                                        'Translation completed with errors'}
                                    {status.status === 'cancelled' &&
                                        'Translation cancelled'}
                                    {status.status === 'failed' &&
                                        'Translation failed'}
                                </p>
                            </div>

                            <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50">
                                {status.translated > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-neutral-500 dark:text-neutral-400">
                                            Translated
                                        </span>
                                        <span className="font-medium text-green-600 dark:text-green-400">
                                            {status.translated}
                                        </span>
                                    </div>
                                )}
                                {status.failed > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-neutral-500 dark:text-neutral-400">
                                            Failed
                                        </span>
                                        <span className="font-medium text-red-600 dark:text-red-400">
                                            {status.failed}
                                        </span>
                                    </div>
                                )}
                                {status.error && (
                                    <p className="text-sm text-red-500">
                                        {status.error}
                                    </p>
                                )}
                            </div>

                            {status.failures.length > 0 && (
                                <div className="max-h-32 space-y-1 overflow-y-auto">
                                    {status.failures.map((f) => (
                                        <div
                                            key={f.key_id}
                                            className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400"
                                        >
                                            <span className="font-mono">
                                                #{f.key_id}
                                            </span>
                                            <span>{f.error}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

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
