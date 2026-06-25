import {
    AdminDataTable,
    type PaginatedData,
    type TableConfig,
} from '@free/components/data-table';
import { ClockCircle } from '@free/lib/icons';
import type { BreadcrumbItem } from '@free/types';
import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { index } from '@/routes/ltu/activity';
import { index as languagesIndex } from '@/routes/ltu/languages';

interface ActivityItem {
    id: number;
    action: string;
    user_name: string;
    subject_type: string | null;
    details: string | null;
    created_at: string;
    [key: string]: unknown;
}

interface PageProps {
    data: PaginatedData<ActivityItem>;
    tableConfig: TableConfig;
    [key: string]: unknown;
}

const PLACEHOLDER_DATA: ActivityItem[] = [
    {
        id: 1,
        action: 'Translation Updated',
        user_name: 'John Doe',
        subject_type: 'Translation',
        details: 'Key: auth.login',
        created_at: '2 hours ago',
    },
    {
        id: 2,
        action: 'Contributor Invited',
        user_name: 'Jane Smith',
        subject_type: 'Contributor',
        details: 'Email: bob@example.com · Role: translator',
        created_at: '5 hours ago',
    },
    {
        id: 3,
        action: 'Translation Approved',
        user_name: 'Alice Martin',
        subject_type: 'Translation',
        details: null,
        created_at: '1 day ago',
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Translations', href: languagesIndex().url },
    { title: 'Activity Log', href: index().url },
];

export default function ActivityIndex() {
    const { data, tableConfig } = usePage<PageProps>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Activity Log" />

            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4">
                <AdminDataTable
                    data={data}
                    tableConfig={tableConfig}
                    route={index().url}
                    getRowId={(row) => row.id}
                    placeholderData={PLACEHOLDER_DATA}
                    emptyState={{
                        icon: ClockCircle,
                        title: 'No activity yet',
                        description:
                            'Actions will be logged here as contributors make changes.',
                    }}
                    compactToolbar
                    columnStorageKey="ltu-activity-columns"
                />
            </div>
        </AppLayout>
    );
}
