import {
    AdminDataTable,
    type PaginatedData,
    type RowAction,
    type TableConfig,
} from '@free/components/data-table';
import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Spinner } from '@free/components/ui/spinner';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@free/components/ui/tabs';
import { apiPost } from '@free/lib/api';
import { Diff, History, UndoLeftRound } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, router, usePage } from '@inertiajs/react';
import { XIcon } from 'lucide-react';
import { useCallback, useState } from 'react';
import { BulkRollbackDialog } from '@/components/translations/bulk-rollback-dialog';
import {
    InlineDiff,
    SideBySideDiff,
} from '@/components/translations/revision-diff';
import { RollbackConfirmDialog } from '@/components/translations/rollback-confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { index as historyIndex } from '@/routes/ltu/history';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { edit as phraseEdit } from '@/routes/ltu/phrases';
import { rollback as rollbackRoute } from '@/routes/ltu/revisions';

interface RevisionRow {
    id: number;
    translation_id: number;
    key: string | null;
    language: { id: number; code: string; name: string } | null;
    old_value: string | null;
    new_value: string | null;
    diff: string;
    change_type: string;
    changed_by_name: string | null;
    created_at: string;
    created_at_at: string;
    translation: {
        id: number;
        language_id: number;
        translation_key: {
            id: number;
            key: string;
            group: { id: number; name: string };
        } | null;
        language: { id: number; code: string; name: string } | null;
    };
}

interface Contributor {
    id: string;
    name: string;
}

interface PlaceholderRevision {
    id: number;
    translation_id: number;
    key: string | null;
    language: { id: number; code: string; name: string } | null;
    old_value: string | null;
    new_value: string | null;
    diff: string;
    change_type: string;
    changed_by_name: string | null;
    created_at: string;
    created_at_at: string;
    translation: {
        id: number;
        language_id: number;
        translation_key: {
            id: number;
            key: string;
            group: { id: number; name: string };
        } | null;
        language: { id: number; code: string; name: string } | null;
    };
}

const PLACEHOLDER_DATA: PlaceholderRevision[] = Array.from(
    { length: 5 },
    (_, i) => ({
        id: i + 1,
        translation_id: i + 1,
        key: `translation.key.${i + 1}`,
        language: { id: i + 1, code: 'en', name: 'English' },
        old_value: 'Original value',
        new_value: 'New value',
        diff: 'diff',
        change_type: 'update',
        changed_by_name: 'John Doe',
        created_at: new Date().toISOString(),
        created_at_at: new Date().toISOString(),
        translation: {
            id: i + 1,
            language_id: i + 1,
            translation_key: {
                id: i + 1,
                key: `translation.key.${i + 1}`,
                group: { id: i + 1, name: 'Group' },
            },
            language: { id: i + 1, code: 'en', name: 'English' },
        },
    }),
);

interface PageProps {
    data: PaginatedData<RevisionRow>;
    tableConfig: TableConfig;
    contributors: Contributor[];
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'History', href: historyIndex().url },
];

export default function HistoryIndex() {
    const { data, tableConfig, contributors } = usePage<PageProps>().props;

    const [rollbackTarget, setRollbackTarget] = useState<RevisionRow | null>(
        null,
    );
    const [rollingBack, setRollingBack] = useState(false);
    const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
    const [diffTarget, setDiffTarget] = useState<RevisionRow | null>(null);

    const handleRollback = useCallback(async (revision: RevisionRow) => {
        setRollingBack(true);
        try {
            await apiPost(rollbackRoute.url(revision.id), {});
            setRollbackTarget(null);
            setDiffTarget(null);
            router.reload();
        } finally {
            setRollingBack(false);
        }
    }, []);

    const rowActions: RowAction<RevisionRow>[] = [
        {
            label: 'Rollback',
            icon: UndoLeftRound,
            variant: 'destructive',
            onClick: (row) => setRollbackTarget(row),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Revision History" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4">
                <AdminDataTable
                    data={data}
                    tableConfig={tableConfig}
                    route={historyIndex().url}
                    getRowId={(row) => row.id}
                    rowActions={rowActions}
                    placeholderData={PLACEHOLDER_DATA}
                    onRowClick={(row) => {
                        const tk = row.translation?.translation_key;
                        const lang = row.translation?.language;
                        if (tk && lang) {
                            router.visit(
                                phraseEdit.url({
                                    language: lang.id,
                                    translationKey: tk.id,
                                }),
                            );
                        }
                    }}
                    customCellRenderers={{
                        diff: (row) => (
                            <button
                                type="button"
                                className="flex w-full items-center justify-center"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDiffTarget(row);
                                }}
                            >
                                <Diff className="size-5 text-muted-foreground transition-colors hover:text-foreground" />
                            </button>
                        ),
                    }}
                    emptyState={{
                        icon: History,
                        title: 'No revisions found',
                        description:
                            'Changes to translations will appear here.',
                    }}
                    toolbarActions={
                        <Button
                            variant="default"
                            size="lg"
                            onClick={() => setBulkDialogOpen(true)}
                        >
                            <UndoLeftRound className="size-4" />
                            Bulk Rollback
                        </Button>
                    }
                    compactToolbar
                    columnStorageKey="ltu-history-columns"
                    exportFilename="revision-history"
                />
            </div>

            <Dialog
                open={!!diffTarget}
                onOpenChange={(open) => {
                    if (!open) setDiffTarget(null);
                }}
            >
                {diffTarget && (
                    <DialogContent className="[&>button:last-child]:hidden">
                        <DialogDescription className="sr-only">
                            Diff for {diffTarget.key ?? 'Unknown key'}
                        </DialogDescription>
                        <Tabs defaultValue="side-by-side">
                            <div className="flex items-center gap-3">
                                <div className="flex min-w-0 flex-1 items-center gap-2">
                                    <Diff className="size-5 shrink-0 text-muted-foreground" />
                                    <DialogTitle className="truncate text-base font-semibold">
                                        {diffTarget.key ?? 'Unknown key'}
                                    </DialogTitle>
                                </div>
                                <TabsList>
                                    <TabsTrigger value="side-by-side">
                                        Side by Side
                                    </TabsTrigger>
                                    <TabsTrigger value="inline">
                                        Inline
                                    </TabsTrigger>
                                </TabsList>
                                <DialogClose asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        className="shrink-0"
                                    >
                                        <span className="sr-only">Close</span>
                                        <XIcon className="size-4" />
                                    </Button>
                                </DialogClose>
                            </div>
                            <TabsContent value="side-by-side" className="py-6">
                                <SideBySideDiff
                                    oldValue={diffTarget.old_value}
                                    newValue={diffTarget.new_value}
                                />
                            </TabsContent>
                            <TabsContent value="inline" className="py-6">
                                <InlineDiff
                                    oldValue={diffTarget.old_value}
                                    newValue={diffTarget.new_value}
                                />
                            </TabsContent>
                            <div className="flex justify-end">
                                <Button
                                    variant="destructive"
                                    className="w-full"
                                    size="lg"
                                    disabled={rollingBack}
                                    onClick={() => handleRollback(diffTarget)}
                                >
                                    {rollingBack ? (
                                        <>
                                            <Spinner className="size-4" />
                                            Rolling back...
                                        </>
                                    ) : (
                                        <>
                                            <UndoLeftRound className="size-4" />
                                            Rollback
                                        </>
                                    )}
                                </Button>
                            </div>
                        </Tabs>
                    </DialogContent>
                )}
            </Dialog>

            <RollbackConfirmDialog
                open={!!rollbackTarget}
                onOpenChange={(open) => {
                    if (!open) setRollbackTarget(null);
                }}
                onConfirm={() =>
                    rollbackTarget && handleRollback(rollbackTarget)
                }
                processing={rollingBack}
                keyName={rollbackTarget?.key ?? null}
                oldValue={rollbackTarget?.old_value ?? null}
                newValue={rollbackTarget?.new_value ?? null}
            />

            <BulkRollbackDialog
                contributors={contributors}
                open={bulkDialogOpen}
                onOpenChange={setBulkDialogOpen}
                onComplete={() => router.reload()}
            />
        </AppLayout>
    );
}
