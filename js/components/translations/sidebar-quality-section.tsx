import { SidebarSection } from '@free/components/translations/sidebar-section';
import { Badge } from '@free/components/ui/badge';
import {
    CheckCircle,
    DangerCircle,
    DangerTriangle,
    InfoCircle,
    MinusCircle,
    ShieldCheck,
} from '@free/lib/icons';
import { useMemo } from 'react';
import type {
    QualityCheck,
    QualityIssue,
} from '@/pages/translations/phrases/edit';

interface SidebarQualitySectionProps {
    qualityIssues: QualityIssue[];
    qualityChecks?: QualityCheck[];
    translationIsEmpty?: boolean;
    isOpen: boolean;
    onToggle: () => void;
}

const SEVERITY_CONFIG: Record<
    string,
    {
        icon: React.ComponentType<{ className?: string }>;
        iconClass: string;
        rowClass: string;
    }
> = {
    error: {
        icon: DangerCircle,
        iconClass: 'text-red-500',
        rowClass:
            'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900',
    },
    warning: {
        icon: DangerTriangle,
        iconClass: 'text-amber-500',
        rowClass:
            'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900',
    },
    info: {
        icon: InfoCircle,
        iconClass: 'text-blue-500',
        rowClass:
            'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900',
    },
};

export function SidebarQualitySection({
    qualityIssues,
    qualityChecks = [],
    translationIsEmpty,
    isOpen,
    onToggle,
}: SidebarQualitySectionProps) {
    const issueCount = qualityIssues.length;
    const issuesByCheck = useMemo(() => {
        const map = new Map<string, QualityIssue>();
        for (const issue of qualityIssues) {
            map.set(issue.check, issue);
        }
        return map;
    }, [qualityIssues]);

    const badge = translationIsEmpty ? (
        <Badge variant="outline" className="ml-0.5 text-muted-foreground">
            &mdash;
        </Badge>
    ) : issueCount > 0 ? (
        <Badge variant="destructive" className="ml-0.5 tabular-nums">
            {issueCount}
        </Badge>
    ) : (
        <Badge
            variant="outline"
            className="ml-0.5 border-emerald-200 text-emerald-600 dark:border-emerald-800 dark:text-emerald-400"
        >
            <CheckCircle className="mr-0.5 size-3" />
            OK
        </Badge>
    );

    return (
        <SidebarSection
            icon={ShieldCheck}
            title="Quality"
            isOpen={isOpen}
            onToggle={onToggle}
            badge={badge}
        >
            <div className="space-y-1">
                {translationIsEmpty ? (
                    qualityChecks.map((check) => (
                        <div
                            key={check.check}
                            className="flex items-center gap-2.5 py-0.5"
                        >
                            <MinusCircle className="size-4 shrink-0 text-muted-foreground/40" />
                            <span className="text-sm text-muted-foreground">
                                {check.label}
                            </span>
                        </div>
                    ))
                ) : (
                    <>
                        {qualityChecks.map((check) => {
                            const issue = issuesByCheck.get(check.check);

                            if (issue) {
                                const config = SEVERITY_CONFIG[issue.severity];
                                const Icon = config.icon;
                                return (
                                    <div
                                        key={check.check}
                                        className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 ${config.rowClass}`}
                                    >
                                        <Icon
                                            className={`mt-0.5 size-4 shrink-0 ${config.iconClass}`}
                                        />
                                        <div className="min-w-0">
                                            <span className="text-sm font-medium text-sidebar-foreground">
                                                {issue.checkLabel}
                                            </span>
                                            <p className="text-sm leading-snug text-sidebar-foreground/60">
                                                {issue.message}
                                            </p>
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div
                                    key={check.check}
                                    className="flex items-center gap-2.5 py-0.5"
                                >
                                    <CheckCircle className="size-4 shrink-0 text-emerald-500" />
                                    <span className="text-sm text-sidebar-foreground/60">
                                        {check.label}
                                    </span>
                                </div>
                            );
                        })}

                        {qualityChecks.length === 0 && issueCount === 0 && (
                            <div className="flex items-center gap-2.5 py-1 text-sm text-emerald-600 dark:text-emerald-400">
                                <CheckCircle className="size-4" />
                                <span>All checks passed</span>
                            </div>
                        )}

                        {qualityChecks.length === 0 &&
                            issueCount > 0 &&
                            qualityIssues.map((issue, idx) => {
                                const config = SEVERITY_CONFIG[issue.severity];
                                const Icon = config.icon;
                                return (
                                    <div
                                        key={idx}
                                        className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 ${config.rowClass}`}
                                    >
                                        <Icon
                                            className={`mt-0.5 size-4 shrink-0 ${config.iconClass}`}
                                        />
                                        <div className="min-w-0">
                                            <span className="text-sm font-medium text-sidebar-foreground">
                                                {issue.checkLabel}
                                            </span>
                                            <p className="text-sm leading-snug text-sidebar-foreground/60">
                                                {issue.message}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                    </>
                )}
            </div>
        </SidebarSection>
    );
}
