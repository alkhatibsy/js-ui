import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Spinner } from '@free/components/ui/spinner';
import { UndoLeftRound } from '@free/lib/icons';
import { RevisionDiff } from '@/components/translations/revision-diff';

interface RollbackConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    processing: boolean;
    keyName: string | null;
    oldValue: string | null;
    newValue: string | null;
}

export function RollbackConfirmDialog({
    open,
    onOpenChange,
    onConfirm,
    processing,
    keyName,
    oldValue,
    newValue,
}: RollbackConfirmDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UndoLeftRound className="size-5" />
                        Rollback Translation
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Confirm rollback for {keyName}.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {keyName && (
                        <div className="rounded-lg bg-neutral-50 px-4 py-3 dark:bg-neutral-800/50">
                            <p className="font-mono text-sm text-neutral-900 dark:text-neutral-100">
                                {keyName}
                            </p>
                        </div>
                    )}

                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        This will restore the translation to its previous value.
                    </p>

                    <RevisionDiff oldValue={oldValue} newValue={newValue} />

                    <div className="grid grid-cols-5 gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="col-span-2"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            className="col-span-3"
                            onClick={onConfirm}
                            disabled={processing}
                        >
                            {processing ? (
                                <>
                                    <Spinner className="size-4" />
                                    Rolling back...
                                </>
                            ) : (
                                'Confirm Rollback'
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
