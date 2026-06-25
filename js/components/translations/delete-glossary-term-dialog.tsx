import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { router } from '@inertiajs/react';
import * as React from 'react';
import { destroy } from '@/routes/ltu/glossary';

interface GlossaryTerm {
    id: number;
    source_term: string;
    translations_count: number;
}

export function DeleteGlossaryTermDialog({
    term,
    open,
    onOpenChange,
}: {
    term: GlossaryTerm;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [processing, setProcessing] = React.useState(false);

    const handleDelete = () => {
        setProcessing(true);
        router.delete(destroy.url(term.id), {
            onSuccess: () => onOpenChange(false),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Delete Glossary Term</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete this term?
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4">
                    <div className="rounded-lg border bg-muted/30 p-3">
                        <p className="font-medium">{term.source_term}</p>
                        {term.translations_count > 0 && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                This will delete the term and{' '}
                                {term.translations_count}{' '}
                                {term.translations_count === 1
                                    ? 'translation'
                                    : 'translations'}
                                .
                            </p>
                        )}
                    </div>

                    <p className="text-sm text-muted-foreground">
                        This action cannot be undone.
                    </p>

                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={processing}
                        >
                            {processing ? 'Deleting...' : 'Delete'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
