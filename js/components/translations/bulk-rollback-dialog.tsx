import { Button } from '@free/components/ui/button';
import { DatePicker } from '@free/components/ui/date-picker';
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
import { apiPost } from '@free/lib/api';
import {
    Calendar,
    Contributor as ContributorIcon,
    UndoLeftRound,
} from '@free/lib/icons';
import { format } from 'date-fns';
import { useCallback, useState } from 'react';
import {
    bulkRollbackContributor,
    bulkRollbackDate,
    bulkRollbackPreview,
} from '@/routes/ltu/revisions';

type Step = 'choose' | 'configure' | 'preview' | 'done';
type Mode = 'contributor' | 'date';

interface Contributor {
    id: string;
    name: string;
}

interface BulkRollbackDialogProps {
    contributors: Contributor[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onComplete: () => void;
}

export function BulkRollbackDialog({
    contributors,
    open,
    onOpenChange,
    onComplete,
}: BulkRollbackDialogProps) {
    const [step, setStep] = useState<Step>('choose');
    const [mode, setMode] = useState<Mode | null>(null);
    const [contributorId, setContributorId] = useState('');
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [previewCount, setPreviewCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ rolled_back: number } | null>(null);

    const reset = useCallback(() => {
        setStep('choose');
        setMode(null);
        setContributorId('');
        setDate(undefined);
        setPreviewCount(0);
        setLoading(false);
        setResult(null);
    }, []);

    const handleOpenChange = useCallback(
        (v: boolean) => {
            if (!v) {
                reset();
                if (result) {
                    onComplete();
                }
            }
            onOpenChange(v);
        },
        [reset, result, onComplete, onOpenChange],
    );

    const handleSelectMode = useCallback((m: Mode) => {
        setMode(m);
        setStep('configure');
    }, []);

    const handlePreview = useCallback(async () => {
        setLoading(true);
        try {
            const data = await apiPost<{
                affected_count: number;
                revision_count: number;
            }>(bulkRollbackPreview.url(), {
                type: mode,
                contributor_id:
                    mode === 'contributor' ? contributorId : undefined,
                after_date:
                    mode === 'date' && date
                        ? format(date, 'yyyy-MM-dd')
                        : undefined,
            });
            setPreviewCount(data.affected_count);
            setStep('preview');
        } finally {
            setLoading(false);
        }
    }, [mode, contributorId, date]);

    const handleConfirm = useCallback(async () => {
        setLoading(true);
        try {
            let stats: { rolled_back: number };
            if (mode === 'contributor') {
                const data = await apiPost<{
                    stats: { rolled_back: number };
                }>(bulkRollbackContributor.url(), {
                    contributor_id: contributorId,
                });
                stats = data.stats;
            } else {
                const data = await apiPost<{
                    stats: { rolled_back: number };
                }>(bulkRollbackDate.url(), {
                    after_date: date ? format(date, 'yyyy-MM-dd') : '',
                });
                stats = data.stats;
            }
            setResult(stats);
            setStep('done');
        } finally {
            setLoading(false);
        }
    }, [mode, contributorId, date]);

    const canPreview =
        (mode === 'contributor' && contributorId) || (mode === 'date' && date);

    const selectedContributorName =
        contributors.find((c) => c.id === contributorId)?.name ?? '';

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UndoLeftRound className="size-5" />
                        Bulk Rollback
                    </DialogTitle>
                    <DialogDescription>
                        {step === 'choose' &&
                            'Rollback multiple translations at once.'}
                        {step === 'configure' &&
                            mode === 'contributor' &&
                            'Select a contributor to rollback all their changes.'}
                        {step === 'configure' &&
                            mode === 'date' &&
                            'Select a date to rollback all changes made after it.'}
                        {step === 'preview' &&
                            'Review the changes to be rolled back.'}
                        {step === 'done' && 'Rollback complete.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {step === 'choose' && (
                        <div className="grid gap-3">
                            <button
                                type="button"
                                className="flex items-center gap-4 rounded-lg border border-neutral-200 p-4 text-left transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800/50"
                                onClick={() => handleSelectMode('contributor')}
                            >
                                <ContributorIcon className="size-8 shrink-0 text-neutral-400" />
                                <div>
                                    <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                        By Contributor
                                    </p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        Rollback all changes made by a specific
                                        person.
                                    </p>
                                </div>
                            </button>
                            <button
                                type="button"
                                className="flex items-center gap-4 rounded-lg border border-neutral-200 p-4 text-left transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800/50"
                                onClick={() => handleSelectMode('date')}
                            >
                                <Calendar className="size-8 shrink-0 text-neutral-400" />
                                <div>
                                    <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                        By Date
                                    </p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        Rollback all changes made after a
                                        specific date.
                                    </p>
                                </div>
                            </button>
                        </div>
                    )}

                    {step === 'configure' && mode === 'contributor' && (
                        <>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Contributor
                                </label>
                                <Select
                                    value={contributorId}
                                    onValueChange={setContributorId}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select contributor" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {contributors.map((c) => (
                                            <SelectItem key={c.id} value={c.id}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-5 gap-3">
                                <Button
                                    variant="outline"
                                    className="col-span-2"
                                    onClick={() => {
                                        setMode(null);
                                        setStep('choose');
                                    }}
                                >
                                    Back
                                </Button>
                                <Button
                                    className="col-span-3"
                                    onClick={handlePreview}
                                    disabled={loading || !canPreview}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner className="size-4" />
                                            Loading...
                                        </>
                                    ) : (
                                        'Preview'
                                    )}
                                </Button>
                            </div>
                        </>
                    )}

                    {step === 'configure' && mode === 'date' && (
                        <>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Rollback changes after
                                </label>
                                <DatePicker
                                    value={date}
                                    onChange={setDate}
                                    placeholder="Select a date"
                                    maxDate={new Date()}
                                />
                            </div>

                            <div className="grid grid-cols-5 gap-3">
                                <Button
                                    variant="outline"
                                    className="col-span-2"
                                    onClick={() => {
                                        setMode(null);
                                        setStep('choose');
                                    }}
                                >
                                    Back
                                </Button>
                                <Button
                                    className="col-span-3"
                                    onClick={handlePreview}
                                    disabled={loading || !canPreview}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner className="size-4" />
                                            Loading...
                                        </>
                                    ) : (
                                        'Preview'
                                    )}
                                </Button>
                            </div>
                        </>
                    )}

                    {step === 'preview' && (
                        <>
                            <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-800/50">
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Rollback type
                                    </span>
                                    <span className="font-medium">
                                        By{' '}
                                        {mode === 'contributor'
                                            ? 'contributor'
                                            : 'date'}
                                    </span>
                                </div>
                                {mode === 'contributor' && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-neutral-500 dark:text-neutral-400">
                                            Contributor
                                        </span>
                                        <span className="font-medium">
                                            {selectedContributorName}
                                        </span>
                                    </div>
                                )}
                                {mode === 'date' && date && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-neutral-500 dark:text-neutral-400">
                                            Changes after
                                        </span>
                                        <span className="font-medium">
                                            {format(date, 'PPP')}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500 dark:text-neutral-400">
                                        Translations affected
                                    </span>
                                    <span className="font-medium">
                                        {previewCount}
                                    </span>
                                </div>
                            </div>

                            {previewCount === 0 && (
                                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                    No translations match the selected criteria.
                                </p>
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
                                    variant="destructive"
                                    className="col-span-3"
                                    onClick={handleConfirm}
                                    disabled={loading || previewCount === 0}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner className="size-4" />
                                            Rolling back...
                                        </>
                                    ) : (
                                        `Rollback ${previewCount} Translations`
                                    )}
                                </Button>
                            </div>
                        </>
                    )}

                    {step === 'done' && result && (
                        <>
                            <div className="flex flex-col items-center gap-2 py-2">
                                <p className="text-sm font-medium">
                                    Successfully rolled back{' '}
                                    {result.rolled_back} translations.
                                </p>
                            </div>
                            <Button
                                className="w-full"
                                onClick={() => handleOpenChange(false)}
                            >
                                Close
                            </Button>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
