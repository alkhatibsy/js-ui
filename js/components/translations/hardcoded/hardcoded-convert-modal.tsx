import { Alert, AlertTitle } from '@free/components/ui/alert';
import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Input } from '@free/components/ui/input';
import { Label } from '@free/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@free/components/ui/select';
import { Spinner } from '@free/components/ui/spinner';
import {
    CloseCircle,
    CodeFile,
    DangerTriangle,
    FileCorrupted,
} from '@free/lib/icons';
import type { SharedData } from '@free/types';
import { useForm, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { HardcodedDiffPreview } from '@/components/translations/hardcoded/hardcoded-diff-preview';
import { checkKey, convert, preview } from '@/routes/ltu/hardcoded';
import type { DiffPreview, HardcodedString } from '@/types/hardcoded';

interface HardcodedConvertModalProps {
    string: HardcodedString | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    groups: string[];
}

export function HardcodedConvertModal({
    string,
    open,
    onOpenChange,
    groups,
}: HardcodedConvertModalProps) {
    const { environment } = usePage<SharedData>().props;
    const isProduction = environment === 'production';
    const [diffPreview, setDiffPreview] = useState<DiffPreview | null>(null);
    const [loading, setLoading] = useState(false);
    const [keyExists, setKeyExists] = useState(false);
    const [useExistingKey, setUseExistingKey] = useState(false);
    const [existingMatch, setExistingMatch] = useState(false);
    const previewDebounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const keyCheckDebounceRef =
        useRef<ReturnType<typeof setTimeout>>(undefined);
    const prevStringIdRef = useRef<number | null>(null);

    const form = useForm({
        key_name: '',
        group: '',
        plural_variable: '',
    });

    if (open && string && prevStringIdRef.current !== string.id) {
        prevStringIdRef.current = string.id;
        setLoading(true);
        setKeyExists(false);
        setUseExistingKey(false);
        setExistingMatch(false);
        setDiffPreview(null);
    }

    if (!open && prevStringIdRef.current !== null) {
        prevStringIdRef.current = null;
    }

    const fetchPreview = useCallback(
        (stringId: number, group: string, keyName: string) => {
            if (!group || !keyName) return;

            const keyParam = `${group}.${keyName}`;
            fetch(preview.url(stringId, { query: { key_name: keyParam } }))
                .then((res) => res.json())
                .then((data) => setDiffPreview(data.preview))
                .catch((e) => console.warn('Failed to load preview:', e));
        },
        [],
    );

    const fetchPreviewDebounced = useCallback(
        (stringId: number, group: string, keyName: string) => {
            clearTimeout(previewDebounceRef.current);
            previewDebounceRef.current = setTimeout(() => {
                fetchPreview(stringId, group, keyName);
            }, 400);
        },
        [fetchPreview],
    );

    const checkKeyExistence = useCallback((group: string, keyName: string) => {
        if (!group || !keyName) {
            setKeyExists(false);
            return;
        }

        clearTimeout(keyCheckDebounceRef.current);
        keyCheckDebounceRef.current = setTimeout(() => {
            fetch(checkKey.url({ query: { group, key_name: keyName } }))
                .then((res) => res.json())
                .then((data) => {
                    setKeyExists(data.exists);
                    setUseExistingKey(false);
                })
                .catch((e) =>
                    console.warn('Failed to check key existence:', e),
                );
        }, 300);
    }, []);

    useEffect(() => {
        if (!string || !open) return;

        let cancelled = false;

        fetch(preview.url(string.id))
            .then((res) => res.json())
            .then((data) => {
                if (cancelled) return;
                setDiffPreview(data.preview);
                form.setData({
                    key_name: data.suggestion.key,
                    group: data.suggestion.group,
                });
                const isExistingMatch = data.existing_match ?? false;
                setExistingMatch(isExistingMatch);
                setKeyExists(data.key_exists ?? false);
                setUseExistingKey(isExistingMatch);
                setLoading(false);
            })
            .catch(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
        // form is unstable (new ref each render); preview is a module-level import
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [string, open]);

    const handleGroupChange = (value: string) => {
        form.setData('group', value);
        setExistingMatch(false);
        checkKeyExistence(value, form.data.key_name);
        if (string) {
            fetchPreviewDebounced(string.id, value, form.data.key_name);
        }
    };

    const handleKeyNameChange = (value: string) => {
        form.setData('key_name', value);
        setExistingMatch(false);
        checkKeyExistence(form.data.group, value);
        if (string) {
            fetchPreviewDebounced(string.id, form.data.group, value);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(convert.url(string!.id), {
            onSuccess: () => {
                onOpenChange(false);
                setDiffPreview(null);
            },
        });
    };

    const handleClose = () => {
        onOpenChange(false);
        setDiffPreview(null);
        setKeyExists(false);
        setUseExistingKey(false);
        setExistingMatch(false);
    };

    const canSubmit =
        !form.processing &&
        !loading &&
        !!form.data.group &&
        !!form.data.key_name &&
        (!keyExists || useExistingKey);

    return (
        <Dialog
            open={open}
            onOpenChange={(v) =>
                !form.processing && (v ? onOpenChange(v) : handleClose())
            }
        >
            <DialogContent
                className="flex max-h-[calc(100vh-4rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-4xl sm:p-0 [&>button:last-child]:hidden"
            >
                    {/* Header */}
                    <div className="flex shrink-0 items-center justify-between border-b px-6 py-4">
                        <DialogHeader className="gap-0">
                            <DialogTitle>Convert Hardcoded String</DialogTitle>
                            <DialogDescription className="sr-only">
                                Replace hardcoded text with a translation
                                function call.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogClose asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                            >
                                <CloseCircle className="size-4" />
                                <span className="sr-only">Close</span>
                            </Button>
                        </DialogClose>
                    </div>

                    {string && (
                        <form
                            onSubmit={handleSubmit}
                            className="flex min-h-0 flex-1 flex-col"
                        >
                            {/* Body */}
                            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
                                {isProduction && (
                                    <div className="flex shrink-0 items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800 dark:bg-red-900/20">
                                        <FileCorrupted className="mt-0.5 size-4 shrink-0 text-red-600 dark:text-red-400" />
                                        <div className="min-w-0 text-sm">
                                            <p className="font-medium text-red-800 dark:text-red-200">
                                                Production environment
                                            </p>
                                            <p className="mt-0.5 text-red-700 dark:text-red-300">
                                                Converting will immediately
                                                modify the source file on disk.
                                                This action cannot be undone.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <Alert className="shrink-0">
                                    <CodeFile className="size-4" />
                                    <AlertTitle className="font-mono text-sm font-normal">
                                        {string.file_path}:{string.line_number}
                                        {string.end_line_number &&
                                            string.end_line_number >
                                                string.line_number &&
                                            `-${string.end_line_number}`}
                                    </AlertTitle>
                                </Alert>

                                <div className="grid shrink-0 gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label htmlFor="group">Group</Label>
                                        <Select
                                            value={form.data.group}
                                            onValueChange={handleGroupChange}
                                        >
                                            <SelectTrigger id="group">
                                                <SelectValue placeholder="Select a group" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {groups.map((g) => (
                                                    <SelectItem
                                                        key={g}
                                                        value={g}
                                                    >
                                                        {g}
                                                    </SelectItem>
                                                ))}
                                                {form.data.group &&
                                                    !groups.includes(
                                                        form.data.group,
                                                    ) && (
                                                        <SelectItem
                                                            value={
                                                                form.data.group
                                                            }
                                                        >
                                                            {form.data.group}{' '}
                                                            (new)
                                                        </SelectItem>
                                                    )}
                                            </SelectContent>
                                        </Select>
                                        {form.errors.group && (
                                            <p className="mt-1 text-sm text-destructive">
                                                {form.errors.group}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="key_name">
                                            Key Name
                                        </Label>
                                        <Input
                                            id="key_name"
                                            value={form.data.key_name}
                                            onChange={(e) =>
                                                handleKeyNameChange(
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        {form.errors.key_name && (
                                            <p className="mt-1 text-sm text-destructive">
                                                {form.errors.key_name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {existingMatch && (
                                    <div className="flex shrink-0 items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800 dark:bg-blue-900/20">
                                        <CodeFile className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
                                        <div className="min-w-0 text-sm">
                                            <p className="font-medium text-blue-800 dark:text-blue-200">
                                                Existing translation found
                                            </p>
                                            <p className="mt-0.5 text-blue-700 dark:text-blue-300">
                                                This text already exists as{' '}
                                                <span className="font-mono">
                                                    {form.data.group}.
                                                    {form.data.key_name}
                                                </span>
                                                {' '}&mdash; it will be reused.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {keyExists && !useExistingKey && !existingMatch && (
                                    <div className="flex shrink-0 items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-900/20">
                                        <DangerTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                        <div className="min-w-0 text-sm">
                                            <p className="font-medium text-amber-800 dark:text-amber-200">
                                                Key already exists in this group
                                            </p>
                                            <p className="mt-1 text-amber-700 dark:text-amber-300">
                                                <span className="font-mono">
                                                    {form.data.group}.
                                                    {form.data.key_name}
                                                </span>{' '}
                                                already exists.
                                            </p>
                                            <div className="mt-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setUseExistingKey(true)
                                                    }
                                                >
                                                    Use existing key
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {Array.isArray(string.parameters) && string.parameters.length > 0 && (
                                    <div className="shrink-0 rounded-lg border px-4 py-3">
                                        <p className="text-sm font-medium">Parameters</p>
                                        <div className="mt-2 space-y-1">
                                            {string.parameters.map((param) => (
                                                <div key={param.name} className="flex items-center gap-2 text-sm">
                                                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                                                        :{param.name}
                                                    </code>
                                                    <span className="text-muted-foreground">&larr;</span>
                                                    <code className="font-mono text-xs text-muted-foreground">
                                                        {param.expr}
                                                    </code>
                                                </div>
                                            ))}
                                        </div>
                                        <label className="mt-3 flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={form.data.plural_variable !== ''}
                                                onChange={(e) => {
                                                    const countParam = string.parameters?.find(p =>
                                                        ['count', 'total', 'number', 'n'].includes(p.name)
                                                    );
                                                    form.setData('plural_variable',
                                                        e.target.checked ? (countParam?.expr || string.parameters![0].expr) : ''
                                                    );
                                                }}
                                                className="rounded border"
                                            />
                                            <span className="text-sm">Use plural forms (trans_choice)</span>
                                        </label>
                                    </div>
                                )}

                                {/* Diff — fills remaining space */}
                                <div className="min-h-0 flex-1">
                                    {loading ? (
                                        <div className="flex h-full animate-pulse flex-col rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#24292e]">
                                            <div className="h-4 w-3/4 rounded bg-neutral-200 dark:bg-neutral-700" />
                                            <div className="mt-2 h-4 w-full rounded bg-neutral-200 dark:bg-neutral-700" />
                                            <div className="mt-2 h-4 w-2/3 rounded bg-neutral-200 dark:bg-neutral-700" />
                                            <div className="mt-2 h-4 w-1/2 rounded bg-neutral-200 dark:bg-neutral-700" />
                                            <div className="mt-2 h-4 w-5/6 rounded bg-neutral-200 dark:bg-neutral-700" />
                                        </div>
                                    ) : diffPreview ? (
                                        <HardcodedDiffPreview
                                            preview={diffPreview}
                                            scannerType={string.scanner_type}
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-neutral-300 dark:border-neutral-600">
                                            <p className="text-sm text-neutral-400">
                                                Enter a group and key name to
                                                see the preview
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex shrink-0 items-center justify-end gap-3 border-t px-6 py-4">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={handleClose}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={!canSubmit}>
                                    {form.processing && <Spinner />}
                                    {form.processing
                                        ? 'Converting...'
                                        : 'Convert'}
                                </Button>
                            </div>
                        </form>
                    )}
            </DialogContent>
        </Dialog>
    );
}
