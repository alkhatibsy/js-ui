import {
    AdminDataTable,
    type PaginatedData,
    type RowAction,
    type TableConfig,
} from '@free/components/data-table';
import { Button } from '@free/components/ui/button';
import { EyeClosed, Magnifer } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { HardcodedConvertModal } from '@/components/translations/hardcoded/hardcoded-convert-modal';
import { HardcodedScanModal } from '@/components/translations/hardcoded/hardcoded-scan-modal';
import AppLayout from '@/layouts/app-layout';
import { index, ignore } from '@/routes/ltu/hardcoded';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { show as sourceShow } from '@/routes/ltu/source';
import type { HardcodedString } from '@/types/hardcoded';

interface PageProps {
    data: PaginatedData<HardcodedString>;
    tableConfig: TableConfig;
    groups: string[];
    [key: string]: unknown;
}

const PLACEHOLDER_DATA: HardcodedString[] = [
    {
        id: 1,
        file_path: 'resources/views/welcome.blade.php',
        line_number: 12,
        end_line_number: null,
        text: 'Welcome to our application',
        text_hash: '',
        element_type: 'html_text',
        scanner_type: 'blade',
        status: 'pending',
        converted_key_id: null,
        line_content: '<h1>Welcome to our application</h1>',
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
    },
    {
        id: 2,
        file_path: 'resources/js/pages/dashboard.tsx',
        line_number: 24,
        end_line_number: null,
        text: 'Dashboard Overview',
        text_hash: '',
        element_type: 'jsx_text',
        scanner_type: 'react',
        status: 'pending',
        converted_key_id: null,
        line_content: '<h1>Dashboard Overview</h1>',
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
    },
    {
        id: 3,
        file_path: 'app/Http/Controllers/UserController.php',
        line_number: 45,
        end_line_number: null,
        text: 'User created successfully',
        text_hash: '',
        element_type: 'session_flash',
        scanner_type: 'php',
        status: 'converted',
        converted_key_id: 1,
        line_content:
            "session()->flash('success', 'User created successfully')",
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Hardcoded Text', href: index().url },
];

export default function HardcodedIndex() {
    const { data, tableConfig, groups } = usePage<PageProps>().props;
    const [scanModalOpen, setScanModalOpen] = useState(false);
    const [convertString, setConvertString] = useState<HardcodedString | null>(
        null,
    );

    const rowActions: RowAction<HardcodedString>[] = [
        {
            label: 'Ignore',
            icon: EyeClosed,
            onClick: (row) => router.post(ignore.url(row.id)),
            disabled: (row) => row.status !== 'pending',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Hardcoded Text Detection" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4">
                <AdminDataTable
                    data={data}
                    tableConfig={tableConfig}
                    route={index().url}
                    getRowId={(row) => row.id}
                    rowActions={rowActions}
                    onRowClick={(row) => {
                        if (row.status === 'pending') {
                            setConvertString(row);
                        } else if (row.status === 'converted' && row.converted_key_id) {
                            window.open(sourceShow.url(row.converted_key_id), '_blank');
                        }
                    }}
                    placeholderData={PLACEHOLDER_DATA}
                    emptyState={{
                        icon: Magnifer,
                        title: 'No hardcoded strings found',
                        description:
                            'Run a scan to detect hardcoded text in your project.',
                    }}
                    toolbarActions={
                        <Button
                            size="lg"
                            onClick={() => setScanModalOpen(true)}
                        >
                            <Magnifer className="size-4" />
                            Scan Project
                        </Button>
                    }
                    compactToolbar
                    columnStorageKey="ltu-hardcoded-columns"
                    exportFilename="hardcoded-strings"
                />
            </div>

            <HardcodedScanModal
                open={scanModalOpen}
                onOpenChange={setScanModalOpen}
            />

            <HardcodedConvertModal
                string={convertString}
                open={!!convertString}
                onOpenChange={(v) => !v && setConvertString(null)}
                groups={groups}
            />
        </AppLayout>
    );
}
