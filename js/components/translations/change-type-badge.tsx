import { Badge } from '@free/components/ui/badge';
import { Stars, UndoLeftRound } from '@free/lib/icons';
import { cn } from '@free/lib/utils';

const CHANGE_TYPE_CONFIG: Record<
    string,
    {
        label: string;
        className: string;
        icon?: React.ComponentType<{ className?: string }>;
    }
> = {
    manual: {
        label: 'Manual',
        className:
            'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300',
    },
    import: {
        label: 'Import',
        className:
            'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-300',
    },
    ai: {
        label: 'AI',
        className:
            'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300',
        icon: Stars,
    },
    rollback: {
        label: 'Rollback',
        className:
            'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300',
        icon: UndoLeftRound,
    },
    bulk: {
        label: 'Bulk',
        className:
            'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    },
};

interface ChangeTypeBadgeProps {
    type: string;
    className?: string;
}

export function ChangeTypeBadge({ type, className }: ChangeTypeBadgeProps) {
    const config = CHANGE_TYPE_CONFIG[type] ?? {
        label: type,
        className: 'border-gray-200 bg-gray-50 text-gray-700',
    };
    const Icon = config.icon;

    return (
        <Badge
            variant="outline"
            className={cn(
                'gap-1 text-[10px] font-medium',
                config.className,
                className,
            )}
        >
            {Icon && <Icon className="size-3" />}
            {config.label}
        </Badge>
    );
}
