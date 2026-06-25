import {
    AdminDataTable,
    type PaginatedData,
    type RowAction,
    type TableConfig,
} from '@free/components/data-table';
import HighlightedText from '@free/components/translations/highlighted-text';
import { Button } from '@free/components/ui/button';
import { MagicStick, Scanner, ShieldCheck } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { edit as phraseEdit } from '@/routes/ltu/phrases';
import { fix, fixAll, scan, index } from '@/routes/ltu/quality-report';

interface Issue {
    id: number;
    key: string | null;
    language: { id: number; name: string; code: string } | null;
    check: string;
    severity: 'error' | 'warning' | 'info';
    value: string | null;
    message: string;
    suggestion: string | null;
    auto_fixable: boolean;
    translation_key_id: number;
    language_id: number;
}

interface PageProps {
    data: PaginatedData<Issue>;
    tableConfig: TableConfig;
    [key: string]: unknown;
}

const PLACEHOLDER_DATA: Issue[] = [
    {
        id: 1,
        key: 'auth.login',
        language: { id: 1, name: 'French', code: 'fr' },
        check: 'whitespace',
        severity: 'info',
        value: ' Se connecter ',
        message: 'Translation has leading/trailing whitespace',
        suggestion: 'Trim whitespace',
        auto_fixable: true,
        translation_key_id: 1,
        language_id: 1,
    },
    {
        id: 2,
        key: 'validation.required',
        language: { id: 2, name: 'German', code: 'de' },
        check: 'missing_placeholder',
        severity: 'error',
        value: 'Das Feld ist erforderlich.',
        message: 'Missing placeholder :attribute in translation',
        suggestion: null,
        auto_fixable: false,
        translation_key_id: 2,
        language_id: 2,
    },
    {
        id: 3,
        key: 'auth.throttle',
        language: { id: 3, name: 'Spanish', code: 'es' },
        check: 'casing',
        severity: 'warning',
        value: 'demasiados intentos de :seconds segundos.',
        message: 'First character casing mismatch',
        suggestion: 'Capitalize the first letter',
        auto_fixable: false,
        translation_key_id: 3,
        language_id: 3,
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Quality Report', href: index().url },
];

export default function QualityReportIndex() {
    const { data, tableConfig } = usePage<PageProps>().props;
    const [scanning, setScanning] = useState(false);
    const [fixingAll, setFixingAll] = useState(false);

    const handleScan = useCallback(() => {
        setScanning(true);
        router.post(
            scan().url,
            {},
            {
                preserveScroll: true,
                onFinish: () => setScanning(false),
            },
        );
    }, []);

    const handleFixAll = useCallback(() => {
        setFixingAll(true);
        router.post(
            fixAll().url,
            {},
            {
                preserveScroll: true,
                onFinish: () => setFixingAll(false),
            },
        );
    }, []);

    const rowActions: RowAction<Issue>[] = [
        {
            label: 'Fix',
            icon: MagicStick,
            onClick: (row) => router.post(fix.url(row.id)),
            disabled: (row) => !row.auto_fixable,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Quality Report" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4">
                <AdminDataTable
                    data={data}
                    tableConfig={tableConfig}
                    route={index().url}
                    getRowId={(row) => row.id}
                    onRowClick={(row) =>
                        router.visit(
                            phraseEdit.url({
                                language: row.language_id,
                                translationKey: row.translation_key_id,
                            }),
                        )
                    }
                    rowActions={rowActions}
                    isRowSelectable={(row) => row.auto_fixable}
                    customCellRenderers={{
                        value: (row) =>
                            row.value ? (
                                <span className="text-sm">
                                    <HighlightedText text={row.value} />
                                </span>
                            ) : null,
                        message: (row) => (
                            <span className="text-sm">
                                <HighlightedText text={row.message} />
                            </span>
                        ),
                    }}
                    placeholderData={PLACEHOLDER_DATA}
                    emptyState={{
                        icon: ShieldCheck,
                        title: 'No issues found',
                        description:
                            'Run a validation scan to check your translations for quality issues.',
                    }}
                    toolbarActions={
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="lg"
                                onClick={handleFixAll}
                                disabled={fixingAll || data.total === 0}
                            >
                                <MagicStick className="size-4" />
                                {fixingAll ? 'Fixing...' : 'Fix All'}
                            </Button>
                            <Button
                                size="lg"
                                onClick={handleScan}
                                disabled={scanning}
                            >
                                <Scanner className="size-4" />
                                {scanning ? 'Scanning...' : 'Run Scan'}
                            </Button>
                        </div>
                    }
                    compactToolbar
                    columnStorageKey="ltu-quality-report-columns"
                    exportFilename="quality-report"
                />
            </div>
        </AppLayout>
    );
}
