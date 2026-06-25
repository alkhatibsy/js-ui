import { Button } from '@free/components/ui/button';
import { Checkbox } from '@free/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@free/components/ui/field';
import { Input } from '@free/components/ui/input';
import { Textarea } from '@free/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import * as React from 'react';
import { update } from '@/routes/ltu/glossary';

interface GlossaryTerm {
    id: number;
    source_term: string;
    context: string | null;
    case_sensitive: boolean;
    exact_match: boolean;
}

export function EditGlossaryTermDialog({
    term,
    open,
    onOpenChange,
}: {
    term: GlossaryTerm;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const form = useForm({
        source_term: term.source_term,
        context: term.context ?? '',
        case_sensitive: term.case_sensitive ?? false,
        exact_match: term.exact_match ?? false,
    });

    React.useEffect(() => {
        form.setData({
            source_term: term.source_term,
            context: term.context ?? '',
            case_sensitive: term.case_sensitive ?? false,
            exact_match: term.exact_match ?? false,
        });
        // form is unstable (new ref each render); term fields change with term.id
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [term.id]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update.url(term.id), {
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Glossary Term</DialogTitle>
                    <DialogDescription>
                        Update the source term or its context.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Field data-invalid={!!form.errors.source_term}>
                        <FieldLabel htmlFor="edit-source_term">
                            Source Term
                        </FieldLabel>
                        <Input
                            id="edit-source_term"
                            value={form.data.source_term}
                            onChange={(e) =>
                                form.setData('source_term', e.target.value)
                            }
                            autoFocus
                        />
                        <FieldError>{form.errors.source_term}</FieldError>
                    </Field>

                    <Field data-invalid={!!form.errors.context}>
                        <FieldLabel htmlFor="edit-context">
                            Context (optional)
                        </FieldLabel>
                        <Textarea
                            id="edit-context"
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
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
