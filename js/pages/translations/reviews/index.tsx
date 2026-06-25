import {
    AdminDataTable,
    type PaginatedData,
    type TableConfig,
} from '@free/components/data-table';
import { Button } from '@free/components/ui/button';
import { Flag } from '@free/components/ui/flag';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@free/components/ui/tooltip';
import { CheckCircle, CloseCircle, ShieldCheck } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { RejectDialog } from '@/components/translations/reject-dialog';
import AppLayout from '@/layouts/app-layout';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { edit } from '@/routes/ltu/phrases';
import { approve, bulkAction, index } from '@/routes/ltu/reviews';

interface ReviewRow {
    id: number;
    key: string;
    value: string;
    language_name: string;
    language_code: string;
    language_id: number;
    translated_by_name: string;
    updated_at: string;
    translation_key_id: number;
    translation_key: {
        id: number;
        key: string;
        group: { name: string } | null;
    };
    [key: string]: unknown;
}

interface PageProps {
    data: PaginatedData<ReviewRow>;
    tableConfig: TableConfig;
    [key: string]: unknown;
}

const PLACEHOLDER_DATA: ReviewRow[] = [
    {
        id: 1,
        key: 'auth.login',
        value: 'Iniciar sesion',
        language_name: 'Spanish',
        language_code: 'es',
        language_id: 1,
        translated_by_name: 'John Doe',
        updated_at: '2 hours ago',
        translation_key_id: 1,
        translation_key: { id: 1, key: 'login', group: { name: 'auth' } },
    },
    {
        id: 2,
        key: 'common.save',
        value: 'Speichern',
        language_name: 'German',
        language_code: 'de',
        language_id: 2,
        translated_by_name: 'Jane Smith',
        updated_at: '5 hours ago',
        translation_key_id: 2,
        translation_key: { id: 2, key: 'save', group: { name: 'common' } },
    },
    {
        id: 3,
        key: 'nav.dashboard',
        value: 'Tableau de bord',
        language_name: 'French',
        language_code: 'fr',
        language_id: 3,
        translated_by_name: 'Alice Martin',
        updated_at: '1 day ago',
        translation_key_id: 3,
        translation_key: {
            id: 3,
            key: 'dashboard',
            group: { name: 'nav' },
        },
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Review Queue', href: '#' },
];

export default function ReviewsIndex() {
    const { data, tableConfig } = usePage<PageProps>().props;
    const [rejectItem, setRejectItem] = useState<ReviewRow | null>(null);

    const handleBulkAction = (name: string, ids: (string | number)[]) => {
        if (name === 'approve') {
            router.post(
                bulkAction.url(name),
                { ids },
                {
                    preserveScroll: true,
                },
            );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Review Queue" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4">
                <AdminDataTable
                    data={data}
                    tableConfig={tableConfig}
                    route={index().url}
                    getRowId={(row) => row.id}
                    onRowClick={(row) =>
                        router.visit(
                            edit.url({
                                language: row.language_id,
                                translationKey:
                                    row.translation_key?.id ??
                                    row.translation_key_id,
                            }),
                        )
                    }
                    placeholderData={PLACEHOLDER_DATA}
                    emptyState={{
                        icon: ShieldCheck,
                        title: 'No translations pending review',
                        description:
                            'Translations needing review will appear here.',
                    }}
                    customCellRenderers={{
                        language_code: (row) => (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span className="inline-flex">
                                        <Flag
                                            code={row.language_code}
                                            className="size-5"
                                        />
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                    {row.language_name}
                                </TooltipContent>
                            </Tooltip>
                        ),
                        actions: (row) => (
                            <div
                                className="flex items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-7 text-destructive/70 hover:text-destructive"
                                            onClick={() => setRejectItem(row)}
                                            aria-label="Reject"
                                        >
                                            <CloseCircle className="size-4" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Reject</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-7 text-emerald-600/70 hover:text-emerald-600"
                                            onClick={() =>
                                                router.post(
                                                    approve.url(row.id),
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                            aria-label="Approve"
                                        >
                                            <CheckCircle className="size-4" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Approve</TooltipContent>
                                </Tooltip>
                            </div>
                        ),
                    }}
                    compactToolbar
                    columnStorageKey="ltu-reviews-columns"
                    onBulkAction={handleBulkAction}
                />
            </div>

            {rejectItem && (
                <RejectDialog
                    translationId={rejectItem.id}
                    open={!!rejectItem}
                    onOpenChange={(v) => !v && setRejectItem(null)}
                />
            )}
        </AppLayout>
    );
}
