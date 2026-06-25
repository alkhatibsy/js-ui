import { SidebarSection } from '@free/components/translations/sidebar-section';
import { Badge } from '@free/components/ui/badge';
import { Code } from '@free/lib/icons';
import { useEffect, useState } from 'react';
import { keyContext } from '@/routes/ltu/ai';

interface CodeUsage {
    id: number;
    file_path: string;
    line_number: number;
    end_line_number: number | null;
    element_type: string | null;
    file_type: string | null;
}

interface SidebarCodeSectionProps {
    translationKeyId: number;
    isOpen: boolean;
    onToggle: () => void;
}

export function SidebarCodeSection({
    translationKeyId,
    isOpen,
    onToggle,
}: SidebarCodeSectionProps) {
    const [usages, setUsages] = useState<CodeUsage[]>([]);

    useEffect(() => {
        fetch(keyContext.url(translationKeyId))
            .then((res) => res.json())
            .then((data) => setUsages(data.contexts ?? []))
            .catch((e) => console.warn('Failed to load code usages:', e));
    }, [translationKeyId]);

    return (
        <SidebarSection
            icon={Code}
            title="Code Usage"
            isOpen={isOpen}
            onToggle={onToggle}
            badge={
                <Badge variant="outline" className="ml-0.5 tabular-nums">
                    {usages.length}
                </Badge>
            }
            contentClassName="px-2 pb-3"
        >
            {usages.length === 0 ? (
                <p className="px-2 py-3 text-center text-sm text-sidebar-foreground/50">
                    No code references found. Run a context scan to detect
                    usages.
                </p>
            ) : (
                <div className="space-y-0.5">
                    {usages.map((usage) => (
                        <div
                            key={usage.id}
                            className="group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent"
                        >
                            <Code className="size-4 shrink-0 text-sidebar-foreground/50" />
                            <span className="truncate font-mono text-sm text-sidebar-foreground/60 group-hover:text-sidebar-foreground">
                                {usage.file_path}
                            </span>
                            <span className="shrink-0 text-sm text-sidebar-foreground/40">
                                :{usage.line_number}
                            </span>
                            {usage.element_type && (
                                <Badge
                                    variant="outline"
                                    className="ml-auto h-5 shrink-0 text-[10px]"
                                >
                                    {usage.element_type}
                                </Badge>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </SidebarSection>
    );
}
