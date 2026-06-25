import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type HighlighterCore, createHighlighterCore } from 'shiki/core';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';
import type { DiffPreview } from '@/types/hardcoded';

const LANG_MAP: Record<string, string> = {
    blade: 'blade',
    vue: 'vue',
    react: 'tsx',
    php: 'php',
};

let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
    if (!highlighterPromise) {
        highlighterPromise = createHighlighterCore({
            themes: [
                import('shiki/themes/github-dark.mjs'),
                import('shiki/themes/github-light.mjs'),
            ],
            langs: [
                import('shiki/langs/php.mjs'),
                import('shiki/langs/blade.mjs'),
                import('shiki/langs/vue.mjs'),
                import('shiki/langs/tsx.mjs'),
            ],
            engine: createOnigurumaEngine(import('shiki/wasm')),
        });
    }
    return highlighterPromise;
}

getHighlighter();

function isDarkMode(): boolean {
    return document.documentElement.classList.contains('dark');
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function highlightLine(
    highlighter: HighlighterCore,
    content: string,
    lang: string,
): string {
    try {
        return highlighter.codeToHtml(content, {
            lang,
            theme: isDarkMode() ? 'github-dark' : 'github-light',
            structure: 'inline',
        });
    } catch {
        return escapeHtml(content);
    }
}

interface DiffLine {
    lineNumber: number;
    type: 'context' | 'removed' | 'added';
    html: string;
}

interface HardcodedDiffPreviewProps {
    preview: DiffPreview;
    scannerType?: string;
}

export function HardcodedDiffPreview({
    preview,
    scannerType = 'php',
}: HardcodedDiffPreviewProps) {
    const [highlighted, setHighlighted] = useState<{
        key: string;
        lines: DiffLine[];
    } | null>(null);
    const mountedRef = useRef(true);

    const lang = LANG_MAP[scannerType] ?? 'php';
    const cacheKey = `${preview.changed_line}-${preview.changed_end_line}-${lang}-${preview.before.length}`;

    const buildLines = useCallback(
        (highlighter: HighlighterCore | null) => {
            const result: DiffLine[] = [];
            const endLine = preview.changed_end_line ?? preview.changed_line;
            let addedInserted = false;

            for (const line of preview.before) {
                const hl = highlighter
                    ? highlightLine(highlighter, line.content, lang)
                    : escapeHtml(line.content);

                if (line.line >= preview.changed_line && line.line <= endLine) {
                    result.push({
                        lineNumber: line.line,
                        type: 'removed',
                        html: hl,
                    });

                    if (!addedInserted) {
                        const afterLine = preview.after.find(
                            (l) => l.line === preview.changed_line,
                        );
                        if (afterLine) {
                            const aHl = highlighter
                                ? highlightLine(
                                      highlighter,
                                      afterLine.content,
                                      lang,
                                  )
                                : escapeHtml(afterLine.content);
                            result.push({
                                lineNumber: afterLine.line,
                                type: 'added',
                                html: aHl,
                            });
                        }
                        addedInserted = true;
                    }
                } else {
                    result.push({
                        lineNumber: line.line,
                        type: 'context',
                        html: hl,
                    });
                }
            }

            return result;
        },
        [preview, lang],
    );

    const plainLines = useMemo(() => buildLines(null), [buildLines]);

    useEffect(() => {
        mountedRef.current = true;

        getHighlighter().then((highlighter) => {
            if (!mountedRef.current) return;
            setHighlighted({ key: cacheKey, lines: buildLines(highlighter) });
        });

        return () => {
            mountedRef.current = false;
        };
    }, [buildLines, cacheKey]);

    const lines =
        highlighted?.key === cacheKey ? highlighted.lines : plainLines;

    const showTopFold = lines.length > 0 && lines[0].lineNumber > 1;
    const showBottomFold = lines.length > 0;

    const foldRow = (key: string) => (
        <div
            key={key}
            className="flex items-center border-blue-200/60 bg-blue-50 px-4 text-xs leading-7 text-blue-400 dark:border-blue-800/40 dark:bg-blue-900/20 dark:text-blue-500"
        >
            <span className="mr-2 inline-block w-8 text-right select-none">
                ⋯
            </span>
            <span className="mr-2 inline-block w-4" />
        </div>
    );

    return (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-[#24292e]">
            <div className="overflow-x-auto">
                <pre className="min-w-fit text-[13px] leading-6">
                    {showTopFold && foldRow('top-fold')}
                    {lines.map((line) => (
                        <div
                            key={`${line.type}-${line.lineNumber}`}
                            className={`px-4 ${
                                line.type === 'removed'
                                    ? 'bg-red-500/10'
                                    : line.type === 'added'
                                      ? 'bg-green-500/10'
                                      : ''
                            }`}
                        >
                            <span className="mr-2 inline-block w-8 text-right text-neutral-400 select-none dark:text-neutral-500">
                                {line.lineNumber}
                            </span>
                            <span className="mr-2 inline-block w-4 text-center text-neutral-400 select-none dark:text-neutral-500">
                                {
                                    { removed: '−', added: '+', context: ' ' }[
                                        line.type
                                    ]
                                }
                            </span>
                            <span
                                dangerouslySetInnerHTML={{ __html: line.html }}
                            />
                        </div>
                    ))}
                    {showBottomFold && foldRow('bottom-fold')}
                </pre>
            </div>
        </div>
    );
}
