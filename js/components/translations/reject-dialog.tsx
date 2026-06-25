import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Label } from '@free/components/ui/label';
import { useForm } from '@inertiajs/react';
import { reject } from '@/routes/ltu/reviews';

export function RejectDialog({
    translationId,
    open,
    onOpenChange,
}: {
    translationId: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { processing, data, setData, post, errors } = useForm({
        feedback: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(reject.url(translationId), {
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reject Translation</DialogTitle>
                    <DialogDescription>
                        Provide feedback for the translator.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="reject-feedback">Feedback</Label>
                        <textarea
                            id="reject-feedback"
                            value={data.feedback}
                            onChange={(e) =>
                                setData('feedback', e.target.value)
                            }
                            placeholder="Explain what needs to change..."
                            rows={3}
                            required
                            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        />
                        {errors.feedback && (
                            <p className="text-sm text-destructive">
                                {errors.feedback}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={processing}
                        >
                            {processing ? 'Rejecting...' : 'Reject'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
