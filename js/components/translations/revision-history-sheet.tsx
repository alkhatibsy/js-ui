import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@free/components/ui/sheet';
import { apiGet, apiPost } from '@free/lib/api';
import { ClockCircle, History, UndoLeftRound } from '@free/lib/icons';
import { formatRelative } from '@free/lib/utils';
import { useCallback, useEffect, useState } from 'react';
import { ChangeTypeBadge } from '@/components/translations/change-type-badge';
import { RevisionDiff } from '@/components/translations/revision-diff';
import {
    index as revisionsIndex,
    rollback as rollbackRoute,
} from '@/routes/ltu/revisions';

interface Revision {
    id: number;
    translation_id: number;
    old_value: string | null;
    new_value: string | null;
    changed_by: string | null;
    changed_by_name: string | null;
    change_type: string;
    metadata: Record<string, unknown> | null;
    created_at: string;
}

interface RevisionHistorySheetProps {
    translationId: number;
    translationKey: string;
    languageName: string;
    currentValue: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRollback?: () => void;
}

export function RevisionHistorySheet({
    translationId,
    translationKey,
    languageName,
    currentValue,
    open,
    onOpenChange,
    onRollback,
}: RevisionHistorySheetProps) {
    const [revisions, setRevisions] = useState<Revision[]>([]);
    const [loading, setLoading] = useState(false);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [rollingBack, setRollingBack] = useState<number | null>(null);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchRevisions = useCallback(
        async (pageNum: number) => {
            setLoading(true);
            try {
                const data = await apiGet<{
                    data: Revision[];
                    meta: { last_page: number; total: number };
                }>(
                    revisionsIndex.url(translationId, {
                        query: { page: pageNum },
                    }),
                );

                setRevisions(data.data);
                setLastPage(data.meta.last_page);
                setTotal(data.meta.total);
                setPage(pageNum);
            } finally {
                setLoading(false);
            }
        },
        [translationId],
    );

    useEffect(() => {
        if (open) {
            fetchRevisions(1);
        }
    }, [open, fetchRevisions]);

    async function handleRollback(revision: Revision) {
        setRollingBack(revision.id);
        try {
            await apiPost(rollbackRoute.url(revision.id), {});
            await fetchRevisions(1);
            onRollback?.();
        } finally {
            setRollingBack(null);
        }
    }

    const isAtVersion = (revision: Revision) =>
        currentValue === revision.old_value;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="flex w-full flex-col overflow-hidden sm:max-w-lg">
                <SheetHeader className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                            <History className="size-4 text-muted-foreground" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <SheetTitle className="text-base">
                                Revision History
                            </SheetTitle>
                            <SheetDescription className="truncate">
                                {languageName}
                            </SheetDescription>
                        </div>
                        {total > 0 && (
                            <Badge
                                variant="outline"
                                className="shrink-0 tabular-nums"
                            >
                                {total} revision{total !== 1 ? 's' : ''}
                            </Badge>
                        )}
                    </div>
                    <div className="rounded-md bg-muted/50 px-3 py-1.5">
                        <code className="text-xs text-muted-foreground">
                            {translationKey}
                        </code>
                    </div>
                </SheetHeader>

                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {loading && revisions.length === 0 ? (
                        <div className="space-y-3 p-4">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="animate-pulse rounded-lg border p-4"
                                >
                                    <div className="mb-3 flex items-center gap-2">
                                        <div className="h-4 w-16 rounded bg-muted" />
                                        <div className="h-4 w-24 rounded bg-muted" />
                                    </div>
                                    <div className="h-3 w-full rounded bg-muted" />
                                    <div className="mt-1.5 h-3 w-2/3 rounded bg-muted" />
                                </div>
                            ))}
                        </div>
                    ) : revisions.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                <History className="size-6 text-muted-foreground/50" />
                            </div>
                            <div>
                                <p className="text-sm font-medium">
                                    No revisions yet
                                </p>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    Changes will appear here once the
                                    translation is edited.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3 p-4">
                            {revisions.map((revision, i) => {
                                const isExpanded = expandedId === revision.id;
                                const atVersion = isAtVersion(revision);
                                const authorName =
                                    revision.changed_by_name ??
                                    (revision.changed_by
                                        ? `User ${revision.changed_by}`
                                        : 'System');

                                return (
                                    <div
                                        key={revision.id}
                                        className="group rounded-lg border bg-card transition-colors"
                                    >
                                        <div className="px-4 pt-3 pb-2.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <ChangeTypeBadge
                                                        type={
                                                            revision.change_type
                                                        }
                                                    />
                                                    {i === 0 && page === 1 && (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-[10px]"
                                                        >
                                                            Latest
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <ClockCircle className="size-3" />
                                                    {formatRelative(
                                                        revision.created_at,
                                                    )}
                                                </div>
                                            </div>

                                            <div className="mt-2 flex items-center gap-1.5 text-sm">
                                                <span className="font-medium text-foreground/80">
                                                    {authorName}
                                                </span>
                                                {!!revision.metadata
                                                    ?.provider && (
                                                    <span className="text-muted-foreground">
                                                        via{' '}
                                                        {String(
                                                            revision.metadata
                                                                .provider,
                                                        )}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-2 rounded-md bg-muted/40 p-2.5 font-mono text-xs leading-relaxed">
                                                <span className="text-red-600/70 line-through dark:text-red-400/70">
                                                    {revision.old_value
                                                        ? revision.old_value
                                                              .length > 80
                                                            ? revision.old_value.slice(
                                                                  0,
                                                                  80,
                                                              ) + '...'
                                                            : revision.old_value
                                                        : '(empty)'}
                                                </span>
                                                <br />
                                                <span className="text-green-700 dark:text-green-400">
                                                    {revision.new_value
                                                        ? revision.new_value
                                                              .length > 80
                                                            ? revision.new_value.slice(
                                                                  0,
                                                                  80,
                                                              ) + '...'
                                                            : revision.new_value
                                                        : '(empty)'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 border-t px-4 py-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 px-2 text-xs"
                                                onClick={() =>
                                                    setExpandedId(
                                                        isExpanded
                                                            ? null
                                                            : revision.id,
                                                    )
                                                }
                                            >
                                                {isExpanded
                                                    ? 'Hide diff'
                                                    : 'View diff'}
                                            </Button>

                                            {!atVersion && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 gap-1 px-2 text-xs text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
                                                    onClick={() =>
                                                        handleRollback(revision)
                                                    }
                                                    disabled={
                                                        rollingBack ===
                                                        revision.id
                                                    }
                                                >
                                                    <UndoLeftRound className="size-3" />
                                                    {rollingBack === revision.id
                                                        ? 'Rolling back...'
                                                        : 'Rollback'}
                                                </Button>
                                            )}

                                            {atVersion && (
                                                <span className="text-xs text-muted-foreground">
                                                    Current version
                                                </span>
                                            )}
                                        </div>

                                        {isExpanded && (
                                            <div className="border-t px-4 py-3">
                                                <RevisionDiff
                                                    oldValue={
                                                        revision.old_value
                                                    }
                                                    newValue={
                                                        revision.new_value
                                                    }
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {lastPage > 1 && (
                        <div className="flex items-center justify-center gap-2 border-t px-4 py-3">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7"
                                disabled={page <= 1 || loading}
                                onClick={() => fetchRevisions(page - 1)}
                            >
                                Previous
                            </Button>
                            <span className="text-xs text-muted-foreground tabular-nums">
                                {page} / {lastPage}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7"
                                disabled={page >= lastPage || loading}
                                onClick={() => fetchRevisions(page + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
