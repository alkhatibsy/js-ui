import { Button } from '@free/components/ui/button';
import { Flag } from '@free/components/ui/flag';
import { Input } from '@free/components/ui/input';
import { Sheet, SheetContent } from '@free/components/ui/sheet';
import { CloseCircle, Pen2 } from '@free/lib/icons';
import { router } from '@inertiajs/react';
import * as React from 'react';
import { EditGlossaryTermDialog } from '@/components/translations/edit-glossary-term-dialog';
import { bulkSetTranslations } from '@/routes/ltu/glossary';

interface GlossaryTranslation {
    id: number;
    language_id: number;
    translation: string;
}

interface GlossaryTerm {
    id: number;
    source_term: string;
    context: string | null;
    case_sensitive: boolean;
    exact_match: boolean;
    translations: GlossaryTranslation[];
}

interface LanguageItem {
    id: number;
    code: string;
    name: string;
}

export function GlossaryTermSheet({
    term,
    languages,
    open,
    onOpenChange,
}: {
    term: GlossaryTerm | null;
    languages: LanguageItem[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [values, setValues] = React.useState<Record<number, string>>({});
    const [originals, setOriginals] = React.useState<Record<number, string>>(
        {},
    );
    const [saving, setSaving] = React.useState(false);
    const [editOpen, setEditOpen] = React.useState(false);

    React.useEffect(() => {
        if (!term) return;
        const initial: Record<number, string> = {};
        for (const t of term.translations) {
            initial[t.language_id] = t.translation;
        }
        setValues(initial);
        setOriginals(initial);
        // State setters are stable; term fields change together with term.id
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [term?.id, term?.translations]);

    const dirtyLanguageIds = React.useMemo(() => {
        return languages
            .map((l) => l.id)
            .filter((id) => {
                const current = values[id] ?? '';
                const original = originals[id] ?? '';
                return current !== original && current.trim() !== '';
            });
    }, [values, originals, languages]);

    const filledCount = React.useMemo(() => {
        return languages.filter((l) => {
            const val = values[l.id] ?? '';
            return val.trim() !== '';
        }).length;
    }, [values, languages]);

    const handleSave = () => {
        if (!term || dirtyLanguageIds.length === 0) return;

        setSaving(true);

        const translations = dirtyLanguageIds.map((langId) => ({
            language_id: langId,
            translation: values[langId],
        }));

        router.put(
            bulkSetTranslations.url(term.id),
            { translations },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            },
        );
    };

    if (!term) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="flex flex-col gap-0 p-0 sm:max-w-md [&>button:last-child]:hidden">
                <div className="flex items-start justify-between border-b px-4 py-3">
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-semibold">
                            {term.source_term}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {filledCount} of {languages.length} translations
                        </p>
                    </div>
                    <div className="ml-2 flex shrink-0 items-center gap-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="size-8 p-0"
                            onClick={() => setEditOpen(true)}
                        >
                            <Pen2 className="size-4" />
                            <span className="sr-only">Edit term</span>
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="size-8 p-0"
                            onClick={() => onOpenChange(false)}
                        >
                            <CloseCircle className="size-4" />
                            <span className="sr-only">Close</span>
                        </Button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-3">
                    <div className="flex flex-col gap-3">
                        {languages.map((lang) => {
                            const current = values[lang.id] ?? '';
                            const original = originals[lang.id] ?? '';
                            const isDirty =
                                current !== original && current.trim() !== '';
                            const isFilled = current.trim() !== '' && !isDirty;

                            return (
                                <div key={lang.id}>
                                    <div className="mb-1.5 flex items-center gap-2">
                                        <Flag
                                            code={lang.code}
                                            className="size-4"
                                        />
                                        <span className="text-sm font-medium">
                                            {lang.name}
                                        </span>
                                        {isDirty && (
                                            <span className="size-1.5 rounded-full bg-amber-500" />
                                        )}
                                        {isFilled && (
                                            <span className="size-1.5 rounded-full bg-emerald-500" />
                                        )}
                                    </div>
                                    <Input
                                        value={current}
                                        onChange={(e) =>
                                            setValues((prev) => ({
                                                ...prev,
                                                [lang.id]: e.target.value,
                                            }))
                                        }
                                        placeholder="Enter translation..."
                                        className="h-9"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="border-t px-4 py-3">
                    <Button
                        onClick={handleSave}
                        disabled={dirtyLanguageIds.length === 0 || saving}
                        className="w-full"
                    >
                        {saving
                            ? 'Saving...'
                            : dirtyLanguageIds.length > 0
                              ? `Save ${dirtyLanguageIds.length} ${dirtyLanguageIds.length === 1 ? 'translation' : 'translations'}`
                              : 'Save'}
                    </Button>
                </div>
            </SheetContent>

            <EditGlossaryTermDialog
                term={term}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </Sheet>
    );
}
