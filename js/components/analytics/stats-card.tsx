import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import { Separator } from '@free/components/ui/separator';
import { Skeleton } from '@free/components/ui/skeleton';
import { cn } from '@free/lib/utils';
import { router } from '@inertiajs/react';

export function StatsCard({
    title,
    badge,
    action,
    children,
}: {
    title: string;
    badge?: number;
    action?: { label: string; href: string };
    children: React.ReactNode;
}) {
    return (
        <div className="group relative z-0 h-[400px] overflow-hidden rounded-lg border border-neutral-200 bg-white sm:rounded-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex h-12 items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {title}
                    </span>
                    {badge !== undefined && badge > 0 && (
                        <Badge variant="destructive" className="text-xs">
                            {badge}
                        </Badge>
                    )}
                </div>
                {action && (
                    <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => router.visit(action.href)}
                    >
                        {action.label}
                    </Button>
                )}
            </div>
            <Separator />
            <div
                className="overflow-y-auto py-1"
                style={{ maxHeight: 'calc(400px - 49px)' }}
            >
                {children}
            </div>
        </div>
    );
}

export function StatsCardSkeleton({
    title,
    rows,
    variant,
}: {
    title: string;
    rows: number;
    variant: 'language' | 'contributor' | 'activity';
}) {
    return (
        <div className="h-[400px] overflow-hidden rounded-lg border border-neutral-200 bg-white sm:rounded-xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex h-12 items-center px-4">
                <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {title}
                </span>
            </div>
            <Separator />
            <div className="py-1">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-2">
                        {variant === 'language' && (
                            <>
                                <Skeleton className="size-5 shrink-0 rounded" />
                                <Skeleton className="h-4 w-20 shrink-0" />
                                <Skeleton className="h-5 w-8 shrink-0 rounded-md" />
                                <Skeleton className="h-1.5 min-w-0 flex-1 rounded-full" />
                                <Skeleton className="h-4 w-10 shrink-0" />
                            </>
                        )}
                        {variant === 'contributor' && (
                            <>
                                <Skeleton className="h-4 w-5 shrink-0" />
                                <Skeleton className="size-7 shrink-0 rounded-full" />
                                <div className="min-w-0 flex-1 space-y-1.5">
                                    <Skeleton className="h-4 w-28" />
                                    <Skeleton className="h-1.5 w-full rounded-full" />
                                </div>
                                <Skeleton className="h-4 w-8 shrink-0" />
                            </>
                        )}
                        {variant === 'activity' && (
                            <>
                                <Skeleton className="h-5 w-12 shrink-0 rounded-md" />
                                <div className="min-w-0 flex-1 space-y-1.5">
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton className="h-3 w-56" />
                                </div>
                                <Skeleton className="h-3 w-16 shrink-0" />
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function EmptyCard({ text }: { text: string }) {
    return (
        <div className="flex h-[300px] items-center justify-center text-sm text-neutral-600 dark:text-neutral-400">
            {text}
        </div>
    );
}

export function ActivityBadge({ type }: { type: string }) {
    const config: Record<string, { label: string; className: string }> = {
        translation: {
            label: 'Edit',
            className:
                'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
        },
        import: {
            label: 'Import',
            className:
                'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
        },
        export: {
            label: 'Export',
            className:
                'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
        },
    };
    const { label, className } = config[type] ?? config.translation;

    return (
        <span
            className={cn(
                'shrink-0 rounded-md px-2 py-0.5 text-xs font-medium',
                className,
            )}
        >
            {label}
        </span>
    );
}
