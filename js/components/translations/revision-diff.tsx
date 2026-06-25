import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@free/components/ui/tabs';
import { cn } from '@free/lib/utils';

interface DiffViewProps {
    oldValue: string | null;
    newValue: string | null;
}

export function RevisionDiff({ oldValue, newValue }: DiffViewProps) {
    return (
        <Tabs defaultValue="side-by-side">
            <TabsList>
                <TabsTrigger value="side-by-side">Side by Side</TabsTrigger>
                <TabsTrigger value="inline">Inline</TabsTrigger>
            </TabsList>
            <TabsContent value="side-by-side">
                <SideBySideDiff oldValue={oldValue} newValue={newValue} />
            </TabsContent>
            <TabsContent value="inline">
                <InlineDiff oldValue={oldValue} newValue={newValue} />
            </TabsContent>
        </Tabs>
    );
}

export function InlineDiff({ oldValue, newValue }: DiffViewProps) {
    const old = oldValue ?? '';
    const current = newValue ?? '';

    if (!old && current) {
        return (
            <div className="rounded-md border bg-muted/30 p-3 font-mono text-sm">
                <span className="rounded bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                    {current}
                </span>
            </div>
        );
    }

    if (old && !current) {
        return (
            <div className="rounded-md border bg-muted/30 p-3 font-mono text-sm">
                <span className="rounded bg-red-100 text-red-800 line-through dark:bg-red-900/40 dark:text-red-300">
                    {old}
                </span>
            </div>
        );
    }

    const segments = computeWordDiff(old, current);

    return (
        <div className="rounded-md border bg-muted/30 p-3 font-mono text-sm leading-relaxed">
            {segments.map((seg, i) => (
                <span
                    key={i}
                    className={cn(
                        seg.type === 'removed' &&
                            'rounded bg-red-100 text-red-800 line-through dark:bg-red-900/40 dark:text-red-300',
                        seg.type === 'added' &&
                            'rounded bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
                    )}
                >
                    {seg.text}
                </span>
            ))}
        </div>
    );
}

export function SideBySideDiff({ oldValue, newValue }: DiffViewProps) {
    const old = oldValue ?? '';
    const current = newValue ?? '';

    return (
        <div className="grid gap-2">
            <div className="rounded-md border border-red-200 bg-red-50/50 p-3 font-mono text-sm dark:border-red-900 dark:bg-red-950/30">
                <div className="mb-1 text-[10px] font-medium text-red-600 uppercase dark:text-red-400">
                    Old
                </div>
                {old || (
                    <span className="text-muted-foreground italic">
                        (empty)
                    </span>
                )}
            </div>
            <div className="rounded-md border border-green-200 bg-green-50/50 p-3 font-mono text-sm dark:border-green-900 dark:bg-green-950/30">
                <div className="mb-1 text-[10px] font-medium text-green-600 uppercase dark:text-green-400">
                    New
                </div>
                {current || (
                    <span className="text-muted-foreground italic">
                        (empty)
                    </span>
                )}
            </div>
        </div>
    );
}

interface DiffSegment {
    type: 'unchanged' | 'added' | 'removed';
    text: string;
}

function computeWordDiff(oldStr: string, newStr: string): DiffSegment[] {
    const oldWords = oldStr.split(/(\s+)/);
    const newWords = newStr.split(/(\s+)/);

    const segments: DiffSegment[] = [];
    const lcs = longestCommonSubsequence(oldWords, newWords);

    let oi = 0;
    let ni = 0;
    let li = 0;

    while (oi < oldWords.length || ni < newWords.length) {
        if (
            li < lcs.length &&
            oi < oldWords.length &&
            ni < newWords.length &&
            oldWords[oi] === lcs[li] &&
            newWords[ni] === lcs[li]
        ) {
            segments.push({ type: 'unchanged', text: lcs[li] });
            oi++;
            ni++;
            li++;
        } else if (
            li < lcs.length &&
            oi < oldWords.length &&
            oldWords[oi] !== lcs[li]
        ) {
            segments.push({ type: 'removed', text: oldWords[oi] });
            oi++;
        } else if (
            li < lcs.length &&
            ni < newWords.length &&
            newWords[ni] !== lcs[li]
        ) {
            segments.push({ type: 'added', text: newWords[ni] });
            ni++;
        } else if (li >= lcs.length && oi < oldWords.length) {
            segments.push({ type: 'removed', text: oldWords[oi] });
            oi++;
        } else if (li >= lcs.length && ni < newWords.length) {
            segments.push({ type: 'added', text: newWords[ni] });
            ni++;
        } else {
            break;
        }
    }

    return segments;
}

function longestCommonSubsequence(a: string[], b: string[]): string[] {
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () =>
        Array(n + 1).fill(0),
    );

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] =
                a[i - 1] === b[j - 1]
                    ? dp[i - 1][j - 1] + 1
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }

    const result: string[] = [];
    let i = m;
    let j = n;
    while (i > 0 && j > 0) {
        if (a[i - 1] === b[j - 1]) {
            result.unshift(a[i - 1]);
            i--;
            j--;
        } else if (dp[i - 1][j] > dp[i][j - 1]) {
            i--;
        } else {
            j--;
        }
    }

    return result;
}
