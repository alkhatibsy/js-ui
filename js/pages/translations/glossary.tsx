import {
    AdminDataTable,
    type PaginatedData,
    type RowAction,
    type TableConfig,
} from '@free/components/data-table';
import { Button } from '@free/components/ui/button';
import {
    AddCircle,
    Book2,
    DownloadMinimalistic,
    TrashBin2,
} from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, usePage } from '@inertiajs/react';
import * as React from 'react';
import { AddGlossaryTermDialog } from '@/components/translations/add-glossary-term-dialog';
import { DeleteGlossaryTermDialog } from '@/components/translations/delete-glossary-term-dialog';
import { GlossaryTermSheet } from '@/components/translations/glossary-term-sheet';
import { ImportGlossaryDialog } from '@/components/translations/import-glossary-dialog';
import AppLayout from '@/layouts/app-layout';
import { exportMethod, index } from '@/routes/ltu/glossary';
import { index as languagesIndex } from '@/routes/ltu/languages';

interface GlossaryTranslation {
    id: number;
    language_id: number;
    translation: string;
    approved_by: string | null;
}

interface GlossaryTerm {
    id: number;
    source_term: string;
    context: string | null;
    case_sensitive: boolean;
    exact_match: boolean;
    created_by: string | null;
    translations_count: number;
    translations: GlossaryTranslation[];
}

interface LanguageItem {
    id: number;
    code: string;
    name: string;
}

interface PageProps {
    data: PaginatedData<GlossaryTerm>;
    tableConfig: TableConfig;
    languages: LanguageItem[];
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Glossary', href: index().url },
];

const PLACEHOLDER_DATA: GlossaryTerm[] = [
    {
        id: 1,
        source_term: 'Dashboard',
        context: 'Main navigation item',
        case_sensitive: false,
        exact_match: false,
        created_by: null,
        translations_count: 3,
        translations: [],
    },
    {
        id: 2,
        source_term: 'Settings',
        context: 'User preferences section',
        case_sensitive: false,
        exact_match: false,
        created_by: null,
        translations_count: 2,
        translations: [],
    },
    {
        id: 3,
        source_term: 'Subscription',
        context: null,
        case_sensitive: true,
        exact_match: true,
        created_by: null,
        translations_count: 1,
        translations: [],
    },
];

export default function Glossary() {
    const { data, tableConfig, languages } = usePage<PageProps>().props;

    const [deleteTerm, setDeleteTerm] = React.useState<GlossaryTerm | null>(
        null,
    );
    const [sheetTerm, setSheetTerm] = React.useState<GlossaryTerm | null>(null);

    const hasData = data.total > 0;

    const handleExport = () => {
        window.location.href = exportMethod.url();
    };

    const rowActions: RowAction<GlossaryTerm>[] = [
        {
            label: 'Delete',
            icon: TrashBin2,
            variant: 'destructive',
            onClick: (row, e) => {
                e?.stopPropagation();
                setDeleteTerm(row);
            },
        },
    ];

    const customCellRenderers = React.useMemo(
        () => ({
            translations_count: (row: GlossaryTerm) => {
                const total = languages.length;
                const filled = row.translations_count;
                const pct = total > 0 ? (filled / total) * 100 : 0;

                return (
                    <div className="flex items-center gap-2">
                        <div className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-all"
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">
                            {filled}/{total}
                        </span>
                    </div>
                );
            },
        }),
        [languages.length],
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Glossary" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4">
                <AdminDataTable
                    data={data}
                    tableConfig={tableConfig}
                    route={index().url}
                    getRowId={(row) => row.id}
                    onRowClick={(row) => setSheetTerm(row)}
                    rowActions={rowActions}
                    customCellRenderers={customCellRenderers}
                    placeholderData={PLACEHOLDER_DATA}
                    emptyState={{
                        icon: Book2,
                        title: 'No glossary terms',
                        description:
                            'Add terms to enforce consistent terminology across translations.',
                    }}
                    toolbarActions={
                        <>
                            <ImportGlossaryDialog
                                trigger={
                                    <Button variant="outline" size="lg">
                                        <DownloadMinimalistic className="size-4" />
                                        Import CSV
                                    </Button>
                                }
                            />
                            <Button
                                variant="outline"
                                size="lg"
                                onClick={handleExport}
                                disabled={!hasData}
                            >
                                <DownloadMinimalistic className="size-4" />
                                Export CSV
                            </Button>
                            <AddGlossaryTermDialog
                                trigger={
                                    <Button size="lg">
                                        <AddCircle className="size-4" />
                                        Add Term
                                    </Button>
                                }
                            />
                        </>
                    }
                    compactToolbar
                    columnStorageKey="ltu-glossary-columns"
                />
            </div>

            <GlossaryTermSheet
                term={sheetTerm}
                languages={languages}
                open={!!sheetTerm}
                onOpenChange={(open) => {
                    if (!open) setSheetTerm(null);
                }}
            />

            {deleteTerm && (
                <DeleteGlossaryTermDialog
                    term={deleteTerm}
                    open={!!deleteTerm}
                    onOpenChange={(open) => {
                        if (!open) setDeleteTerm(null);
                    }}
                />
            )}
        </AppLayout>
    );
}
