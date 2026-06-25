import { SidebarSection } from '@free/components/translations/sidebar-section';
import { Badge } from '@free/components/ui/badge';
import { apiGet } from '@free/lib/api';
import { ClockCircle, History } from '@free/lib/icons';
import { formatRelative } from '@free/lib/utils';
import type { TranslationKey } from '@free/types';
import { useCallback, useEffect, useState } from 'react';
import { ChangeTypeBadge } from '@/components/translations/change-type-badge';
import { index as revisionsIndex } from '@/routes/ltu/revisions';

interface Revision {
    id: number;
    old_value: string | null;
    new_value: string | null;
    changed_by_name: string;
    change_type: string;
    metadata: Record<string, unknown> | null;
    created_at: string;
}

interface RevisionsResponse {
    data: Revision[];
    meta: { total: number };
}

function truncateValue(value: string | null, max = 40): string {
    if (!value) {
        return '(empty)';
    }
    return value.length > max ? value.slice(0, max) + '…' : value;
}

interface SidebarHistorySectionProps {
    translationKey: TranslationKey;
    isOpen: boolean;
    onToggle: () => void;
}

export function SidebarHistorySection({
    translationKey,
    isOpen,
    onToggle,
}: SidebarHistorySectionProps) {
    const translationId = translationKey.translations[0]?.id;

    const [revisions, setRevisions] = useState<Revision[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [loaded, setLoaded] = useState(false);

    const fetchRevisions = useCallback(async () => {
        if (!translationId) {
            return;
        }
        setLoading(true);
        try {
            const data = await apiGet<RevisionsResponse>(
                revisionsIndex.url(translationId, {
                    query: { per_page: 5 },
                }),
            );
            setRevisions(data.data);
            setTotal(data.meta.total);
            setLoaded(true);
        } finally {
            setLoading(false);
        }
    }, [translationId]);

    useEffect(() => {
        if (isOpen && !loaded) {
            fetchRevisions();
        }
    }, [isOpen, loaded, fetchRevisions]);

    useEffect(() => {
        setLoaded(false);
        setRevisions([]);
        setTotal(0);
    }, [translationId]);

    if (!translationId) {
        return (
            <SidebarSection
                icon={History}
                title="History"
                isOpen={isOpen}
                onToggle={onToggle}
                hideSeparator
            >
                <p className="text-sm text-sidebar-foreground/50">
                    No translation yet — save a translation to start tracking
                    history.
                </p>
            </SidebarSection>
        );
    }

    return (
        <SidebarSection
            icon={History}
            title="History"
            isOpen={isOpen}
            onToggle={onToggle}
            badge={
                total > 0 ? (
                    <Badge variant="outline" className="ml-0.5 tabular-nums">
                        {total}
                    </Badge>
                ) : null
            }
            hideSeparator
        >
            {loading && revisions.length === 0 ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex gap-3">
                            <div className="mt-1.5 size-3 shrink-0 animate-pulse rounded-full bg-sidebar-foreground/10" />
                            <div className="flex-1 space-y-1.5">
                                <div className="h-3.5 w-24 animate-pulse rounded bg-sidebar-foreground/10" />
                                <div className="h-3 w-full animate-pulse rounded bg-sidebar-foreground/10" />
                                <div className="h-3 w-20 animate-pulse rounded bg-sidebar-foreground/10" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : revisions.length === 0 ? (
                <p className="text-sm text-sidebar-foreground/50">
                    No changes recorded yet.
                </p>
            ) : (
                <div className="space-y-0">
                    {revisions.map((revision, i) => (
                        <div
                            key={revision.id}
                            className="relative flex gap-3 pb-4 last:pb-0"
                        >
                            {i < revisions.length - 1 && (
                                <div className="absolute top-5 left-1.5 h-[calc(100%-12px)] w-px bg-sidebar-border" />
                            )}
                            <div className="relative mt-1.5 size-3.5 shrink-0 rounded-full border-2 border-sidebar-foreground/20 bg-sidebar" />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                    <ChangeTypeBadge
                                        type={revision.change_type}
                                        className="h-4 px-1 text-[9px]"
                                    />
                                </div>
                                <p className="mt-0.5 truncate text-sm text-sidebar-foreground/60">
                                    {truncateValue(revision.old_value)}
                                    <span className="mx-1 text-sidebar-foreground/30">
                                        →
                                    </span>
                                    {truncateValue(revision.new_value)}
                                </p>
                                <div className="mt-0.5 flex items-center gap-1.5">
                                    <ClockCircle className="size-3.5 text-sidebar-foreground/40" />
                                    <span className="text-xs text-sidebar-foreground/50">
                                        {revision.changed_by_name} &middot;{' '}
                                        {formatRelative(revision.created_at)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}

                    {total > revisions.length && (
                        <p className="pt-1 text-center text-xs text-sidebar-foreground/40">
                            +{total - revisions.length} more — use History
                            button to view all
                        </p>
                    )}
                </div>
            )}
        </SidebarSection>
    );
}
