import { Button } from '@free/components/ui/button';
import { AltArrowRight, Refresh, UndoLeftRound } from '@free/lib/icons';

interface Suggestion {
    source: string;
    translation: string;
    match: number;
}

function SuggestionRow({
    source,
    translation,
    match,
    onUse,
}: Suggestion & { onUse: () => void }) {
    return (
        <button
            type="button"
            onClick={onUse}
            className="group flex w-full items-center gap-3 border-b px-4 py-2.5 text-left transition-colors last:border-b-0 hover:bg-accent/50"
        >
            <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${match >= 90 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : match >= 70 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-muted text-muted-foreground'}`}
            >
                {match}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                {source}
            </span>
            <AltArrowRight className="size-4 shrink-0 text-muted-foreground/30" />
            <span className="min-w-0 flex-1 truncate text-sm">
                {translation}
            </span>
            <span className="flex shrink-0 items-center gap-1 rounded-md border bg-background px-2 py-1 text-xs text-muted-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                <UndoLeftRound className="size-4" />
                Use
            </span>
        </button>
    );
}

interface SuggestionsTabProps {
    suggestions: Suggestion[];
    onUseSuggestion: (translation: string) => void;
}

export function SuggestionsTab({
    suggestions,
    onUseSuggestion,
}: SuggestionsTabProps) {
    return (
        <>
            <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-3">
                <span className="text-sm text-muted-foreground">
                    {suggestions.length} matches from translation memory
                </span>
                <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs">
                    <Refresh className="size-4" />
                    Refresh
                </Button>
            </div>
            <div>
                {suggestions.map((suggestion) => (
                    <SuggestionRow
                        key={suggestion.translation}
                        {...suggestion}
                        onUse={() => onUseSuggestion(suggestion.translation)}
                    />
                ))}
            </div>
        </>
    );
}
