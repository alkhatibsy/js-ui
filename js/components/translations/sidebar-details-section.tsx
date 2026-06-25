import {
    SidebarDetailsSection as BaseSidebarDetailsSection,
    DetailRow,
    formatDate,
} from '@free/components/translations/sidebar-details-section';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@free/components/ui/select';
import type { TranslationKey } from '@free/types';

export { DetailRow, formatDate };

interface SidebarDetailsSectionProps {
    translationKey: TranslationKey;
    showPrioritySelect?: boolean;
    onPriorityChange?: (value: string) => void;
}

export function SidebarDetailsSection({
    translationKey,
    showPrioritySelect = false,
    onPriorityChange,
}: SidebarDetailsSectionProps) {
    const hasParameters =
        translationKey.parameters && translationKey.parameters.length > 0;

    const priorityRow = (
        <DetailRow label="Priority">
            {showPrioritySelect && onPriorityChange ? (
                <Select
                    defaultValue={translationKey.priority ?? 'low'}
                    onValueChange={onPriorityChange}
                >
                    <SelectTrigger className="h-7 w-24 text-xs">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                </Select>
            ) : (
                <span className="rounded bg-sidebar-accent px-1.5 py-0.5 text-xs capitalize">
                    {translationKey.priority ?? 'Low'}
                </span>
            )}
        </DetailRow>
    );

    const parametersSection = hasParameters ? (
        <div className="space-y-1.5">
            <span className="text-xs text-sidebar-foreground/50">
                Parameters
            </span>
            <div className="flex flex-wrap gap-1">
                {translationKey.parameters!.map((param) => (
                    <code
                        key={param}
                        className="rounded bg-sidebar-accent px-1.5 py-0.5 font-mono text-xs"
                    >
                        {param}
                    </code>
                ))}
            </div>
        </div>
    ) : null;

    return (
        <BaseSidebarDetailsSection
            translationKey={translationKey}
            extraDetailsBefore={priorityRow}
            extraDetailsAfter={parametersSection}
        />
    );
}
