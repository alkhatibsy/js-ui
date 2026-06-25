import { Button } from '@free/components/ui/button';
import { Checkbox } from '@free/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@free/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@free/components/ui/field';
import { Input } from '@free/components/ui/input';
import { Textarea } from '@free/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import * as React from 'react';
import { store } from '@/routes/ltu/glossary';

export function AddGlossaryTermDialog({
    trigger,
}: {
    trigger: React.ReactNode;
}) {
    const [open, setOpen] = React.useState(false);

    const form = useForm({
        source_term: '',
        context: '',
        case_sensitive: false as boolean,
        exact_match: false as boolean,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(store.url(), {
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    const handleOpenChange = (value: boolean) => {
        setOpen(value);
        if (!value) {
            form.reset();
            form.clearErrors();
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add Glossary Term</DialogTitle>
                    <DialogDescription>
                        Define a source term to enforce consistent translations.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Field data-invalid={!!form.errors.source_term}>
                        <FieldLabel htmlFor="source_term">
                            Source Term
                        </FieldLabel>
                        <Input
                            id="source_term"
                            value={form.data.source_term}
                            onChange={(e) =>
                                form.setData('source_term', e.target.value)
                            }
                            placeholder="e.g. Dashboard"
                            autoFocus
                        />
                        <FieldError>{form.errors.source_term}</FieldError>
                    </Field>

                    <Field data-invalid={!!form.errors.context}>
                        <FieldLabel htmlFor="context">
                            Context (optional)
                        </FieldLabel>
                        <Textarea
                            id="context"
                            value={form.data.context}
                            onChange={(e) =>
                                form.setData('context', e.target.value)
                            }
                            placeholder="Describe when this term is used..."
                            rows={3}
                        />
                        <FieldError>{form.errors.context}</FieldError>
                    </Field>

                    <div className="space-y-3">
                        <label className="flex cursor-pointer items-center gap-3">
                            <Checkbox
                                checked={form.data.case_sensitive}
                                onCheckedChange={(checked) =>
                                    form.setData(
                                        'case_sensitive',
                                        checked === true,
                                    )
                                }
                            />
                            <div className="grid gap-0.5 leading-none">
                                <span className="text-sm font-medium">
                                    Case sensitive
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Match the exact casing of the term
                                </span>
                            </div>
                        </label>
                        <label className="flex cursor-pointer items-center gap-3">
                            <Checkbox
                                checked={form.data.exact_match}
                                onCheckedChange={(checked) =>
                                    form.setData(
                                        'exact_match',
                                        checked === true,
                                    )
                                }
                            />
                            <div className="grid gap-0.5 leading-none">
                                <span className="text-sm font-medium">
                                    Match whole words
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Only match when the term appears as a
                                    complete word
                                </span>
                            </div>
                        </label>
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Creating...' : 'Create Term'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
