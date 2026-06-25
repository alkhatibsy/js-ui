import { Button } from '@free/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@free/components/ui/tooltip';
import { Book2, CheckCircle, Settings } from '@free/lib/icons';
import { Link } from '@inertiajs/react';
import { index as glossaryIndex } from '@/routes/ltu/glossary';

interface GlossaryEntry {
    term: string;
    translation: string;
    context: string | null;
}

interface GlossaryTabProps {
    entries: GlossaryEntry[];
}

export function GlossaryTab({ entries }: GlossaryTabProps) {
    if (entries.length === 0) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <Book2 className="size-5 text-muted-foreground/60" />
                </div>
                <div>
                    <p className="text-sm font-medium">No matching terms</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Glossary terms that appear in the source text will show
                        here with their approved translations.
                    </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                    <Link href={glossaryIndex().url}>Manage Glossary</Link>
                </Button>
            </div>
        );
    }

    return (
        <>
            <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-3">
                <span className="text-sm text-muted-foreground">
                    Enforced terminology for consistent translations
                </span>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 gap-1 text-xs"
                    asChild
                >
                    <Link href={glossaryIndex().url}>
                        <Settings className="size-4" />
                        Manage
                    </Link>
                </Button>
            </div>
            <table className="w-full">
                <thead>
                    <tr className="border-b bg-muted/30">
                        <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">
                            Source Term
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">
                            Translation
                        </th>
                        <th className="w-20 px-4 py-2 text-left text-xs font-medium text-muted-foreground">
                            Status
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {entries.map((entry) => (
                        <tr
                            key={entry.term}
                            className="transition-colors hover:bg-accent/50"
                        >
                            <td className="px-4 py-2 font-mono text-sm font-medium">
                                {entry.context ? (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <span className="cursor-help border-b border-dashed border-muted-foreground/40">
                                                {entry.term}
                                            </span>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            {entry.context}
                                        </TooltipContent>
                                    </Tooltip>
                                ) : (
                                    <span>{entry.term}</span>
                                )}
                            </td>
                            <td className="px-4 py-2 text-sm text-muted-foreground">
                                {entry.translation}
                            </td>
                            <td className="px-4 py-2">
                                <CheckCircle className="size-4 text-emerald-500" />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
