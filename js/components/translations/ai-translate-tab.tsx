import { Badge } from '@free/components/ui/badge';
import { Button } from '@free/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@free/components/ui/dropdown-menu';
import { Separator } from '@free/components/ui/separator';
import { Spinner } from '@free/components/ui/spinner';
import { ApiError, apiPost } from '@free/lib/api';
import {
    CheckCircle,
    DangerCircle,
    MagicStick,
    MenuDots,
    Refresh,
    Revote,
    Stars,
} from '@free/lib/icons';
import { useState } from 'react';
import { CompareProvidersDialog } from '@/components/translations/compare-providers-dialog';
import { useAvailableProviders } from '@/hooks/use-available-providers';
import { PROVIDER_ICONS, providerLabel } from '@/lib/ai-providers';
import { translate } from '@/routes/ltu/ai';

const TONE_OPTIONS = ['formal', 'casual', 'technical', 'marketing'] as const;
const TONE_LABELS: Record<string, string> = {
    formal: 'Formal',
    casual: 'Casual',
    technical: 'Technical',
    marketing: 'Marketing',
};

const VISIBLE_PROVIDERS_LG = 6;
const VISIBLE_PROVIDERS_SM = 2;

interface AiSuggestion {
    text: string;
    confidence: number;
    reasoning: string;
    isRecommended: boolean;
    warning?: string;
}

interface AiTranslateTabProps {
    translationKeyId: number;
    targetLocale: string;
    sourceText: string;
    hasContextNote: boolean;
    onApply: (text: string) => void;
}

export function AiTranslateTab({
    translationKeyId,
    targetLocale,
    sourceText,
    hasContextNote,
    onApply,
}: AiTranslateTabProps) {
    const {
        availableProviders,
        selectedProvider: provider,
        setSelectedProvider: setProvider,
    } = useAvailableProviders();
    const [tone, setTone] = useState<string>('formal');
    const [includeContext, setIncludeContext] = useState(true);
    const [includeGlossary, setIncludeGlossary] = useState(true);
    const [translating, setTranslating] = useState(false);
    const [suggestions, setSuggestions] = useState<AiSuggestion[]>([]);
    const [error, setError] = useState<{
        message: string;
        keyUrl?: string;
    } | null>(null);
    const [compareOpen, setCompareOpen] = useState(false);

    function handleTranslate(): void {
        setTranslating(true);
        setSuggestions([]);
        setError(null);

        apiPost<{
            variants: {
                translation: string;
                confidence: number;
                notes: string | null;
            }[];
        }>(translate.url(), {
            translation_key_id: translationKeyId,
            target_locale: targetLocale,
            provider: provider || undefined,
            tone: tone || undefined,
            include_context: includeContext,
            include_glossary: includeGlossary,
        })
            .then((data) => {
                setSuggestions(
                    (data.variants ?? []).map((variant, i) => ({
                        text: variant.translation,
                        confidence: Math.round(
                            (variant.confidence ?? 0.85) * 100,
                        ),
                        reasoning: variant.notes || 'AI-generated translation.',
                        isRecommended: i === 0,
                    })),
                );
            })
            .catch((err) => {
                setError({
                    message: err.message || 'Translation failed.',
                    keyUrl:
                        err instanceof ApiError &&
                        typeof err.data.key_url === 'string'
                            ? err.data.key_url
                            : undefined,
                });
            })
            .finally(() => {
                setTranslating(false);
            });
    }

    function handleApply(text: string): void {
        onApply(text);
        setSuggestions([]);
    }

    function renderProviderButton(p: string) {
        const Icon = PROVIDER_ICONS[p] ?? MagicStick;
        return (
            <Button
                key={p}
                variant={provider === p ? 'default' : 'ghost'}
                size="sm"
                className="h-7 gap-1 text-xs"
                onClick={() => setProvider(p)}
            >
                <Icon className="size-4" />
                {providerLabel(p)}
            </Button>
        );
    }

    function renderOverflowMenu(hiddenProviders: string[]) {
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 text-xs"
                    >
                        <MenuDots className="size-4" />+{hiddenProviders.length}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    {hiddenProviders.map((p) => {
                        const Icon = PROVIDER_ICONS[p] ?? MagicStick;
                        return (
                            <DropdownMenuItem
                                key={p}
                                onClick={() => setProvider(p)}
                            >
                                <Icon className="size-4" />
                                {providerLabel(p)}
                            </DropdownMenuItem>
                        );
                    })}
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }

    return (
        <>
            {/* Config toolbar */}
            <div className="shrink-0 border-b bg-muted/20">
                <div className="flex flex-wrap items-center gap-2 px-4 py-2">
                    {availableProviders.length > 0 && (
                        <>
                            {/* Large screens: show up to 6 */}
                            <div className="hidden items-center gap-1 md:flex">
                                {availableProviders
                                    .slice(0, VISIBLE_PROVIDERS_LG)
                                    .map((p) => renderProviderButton(p))}
                                {availableProviders.length >
                                    VISIBLE_PROVIDERS_LG &&
                                    renderOverflowMenu(
                                        availableProviders.slice(
                                            VISIBLE_PROVIDERS_LG,
                                        ),
                                    )}
                            </div>

                            {/* Small screens: show up to 2 */}
                            <div className="flex items-center gap-1 md:hidden">
                                {availableProviders
                                    .slice(0, VISIBLE_PROVIDERS_SM)
                                    .map((p) => renderProviderButton(p))}
                                {availableProviders.length >
                                    VISIBLE_PROVIDERS_SM &&
                                    renderOverflowMenu(
                                        availableProviders.slice(
                                            VISIBLE_PROVIDERS_SM,
                                        ),
                                    )}
                            </div>

                            <Separator orientation="vertical" className="h-5" />
                        </>
                    )}
                    <div className="flex items-center gap-1">
                        {TONE_OPTIONS.map((t) => (
                            <Button
                                key={t}
                                variant={tone === t ? 'secondary' : 'ghost'}
                                size="sm"
                                className="h-7 px-2.5 text-xs"
                                onClick={() => setTone(t)}
                            >
                                {TONE_LABELS[t]}
                            </Button>
                        ))}
                    </div>
                    <div className="ml-auto flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <input
                                type="checkbox"
                                className="size-3 rounded border"
                                checked={includeContext}
                                onChange={(e) =>
                                    setIncludeContext(e.target.checked)
                                }
                            />
                            Context
                        </label>
                        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <input
                                type="checkbox"
                                className="size-3 rounded border"
                                checked={includeGlossary}
                                onChange={(e) =>
                                    setIncludeGlossary(e.target.checked)
                                }
                            />
                            Glossary
                        </label>
                        {availableProviders.length >= 2 && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-7 gap-1.5"
                                onClick={() => setCompareOpen(true)}
                                disabled={translating || !sourceText}
                            >
                                <Revote className="size-4" />
                                Compare
                            </Button>
                        )}
                        <Button
                            size="sm"
                            className="h-7 gap-1.5"
                            onClick={handleTranslate}
                            disabled={
                                translating ||
                                !sourceText ||
                                availableProviders.length === 0
                            }
                        >
                            {translating ? (
                                <Spinner className="size-4" />
                            ) : (
                                <Stars className="size-4" />
                            )}
                            Translate
                        </Button>
                    </div>
                </div>

                {!translating && suggestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 border-t px-4 py-1.5 text-xs text-muted-foreground">
                        <span>Analyzed:</span>
                        {hasContextNote && (
                            <Badge variant="outline" className="h-5">
                                context note
                            </Badge>
                        )}
                        {includeContext && (
                            <Badge variant="outline" className="h-5">
                                code references
                            </Badge>
                        )}
                        {includeGlossary && (
                            <Badge variant="outline" className="h-5">
                                glossary
                            </Badge>
                        )}
                        <span className="ml-auto">
                            {suggestions.length} suggestion
                            {suggestions.length !== 1 ? 's' : ''} &middot;{' '}
                            {TONE_LABELS[tone] ?? tone} tone
                        </span>
                    </div>
                )}
            </div>

            {/* Results */}
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                {translating && (
                    <div className="flex flex-1 flex-col items-center justify-center">
                        <Spinner className="mb-3 size-6 text-primary" />
                        <p className="text-sm text-muted-foreground">
                            Analyzing context and generating translations...
                        </p>
                    </div>
                )}

                {!translating && error && (
                    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-4 rounded-full bg-destructive/10 p-4">
                            <DangerCircle className="size-8 text-destructive" />
                        </div>
                        <p className="mb-1 text-base font-medium">
                            Translation Failed
                        </p>
                        <p className="mb-4 max-w-md text-sm text-muted-foreground">
                            {error.message}
                            {error.keyUrl && (
                                <>
                                    {' '}
                                    <a
                                        href={error.keyUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                                    >
                                        Get your API key here
                                    </a>
                                </>
                            )}
                        </p>
                        <Button
                            variant="outline"
                            onClick={handleTranslate}
                            className="gap-2"
                        >
                            <Refresh className="size-4" />
                            Try Again
                        </Button>
                    </div>
                )}

                {!translating && !error && suggestions.length > 0 && (
                    <div className="space-y-2 p-3">
                        {suggestions.map((suggestion) => (
                            <div
                                key={suggestion.text}
                                className={`rounded-md border px-3.5 py-2.5 transition-colors ${suggestion.isRecommended ? 'border-primary/30 bg-primary/[0.03]' : 'hover:border-muted-foreground/20'}`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="min-w-0 flex-1">
                                        <div className="mb-1.5 flex items-center gap-1.5">
                                            {suggestion.isRecommended ? (
                                                <Badge className="h-5 text-[11px]">
                                                    Recommended
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="outline"
                                                    className="h-5 text-[11px]"
                                                >
                                                    Alternative
                                                </Badge>
                                            )}
                                            <span
                                                className={`text-xs font-semibold tabular-nums ${suggestion.confidence >= 90 ? 'text-emerald-600 dark:text-emerald-400' : suggestion.confidence >= 70 ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}
                                            >
                                                {suggestion.confidence}%
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium">
                                            {suggestion.text}
                                        </p>
                                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                            {suggestion.reasoning}
                                        </p>
                                        {suggestion.warning && (
                                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                                                <DangerCircle className="size-4 shrink-0" />
                                                {suggestion.warning}
                                            </p>
                                        )}
                                    </div>
                                    <Button
                                        size="sm"
                                        variant={
                                            suggestion.isRecommended
                                                ? 'default'
                                                : 'outline'
                                        }
                                        className="mt-0.5 h-7 shrink-0 gap-1 text-xs"
                                        onClick={() =>
                                            handleApply(suggestion.text)
                                        }
                                    >
                                        <CheckCircle className="size-4" />
                                        Apply
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!translating && !error && suggestions.length === 0 && (
                    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-4 rounded-full bg-muted/50 p-4">
                            <Stars className="size-8 text-muted-foreground/40" />
                        </div>
                        <p className="mb-1 text-base font-medium">
                            AI-Powered Translation
                        </p>
                        <p className="mb-6 max-w-md text-sm leading-relaxed text-muted-foreground">
                            Get context-aware translation suggestions. The AI
                            analyzes your glossary, code references, and context
                            notes to produce accurate translations.
                        </p>
                        <Button
                            onClick={handleTranslate}
                            disabled={
                                !sourceText || availableProviders.length === 0
                            }
                            className="gap-2"
                        >
                            <Stars className="size-4" />
                            Translate
                            {provider ? ` with ${providerLabel(provider)}` : ''}
                        </Button>
                    </div>
                )}
            </div>

            {/* Footer */}
            {!translating && suggestions.length > 0 && (
                <div className="flex shrink-0 items-center justify-between border-t bg-muted/20 px-4 py-2.5">
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={handleTranslate}
                    >
                        <Refresh className="size-4" />
                        Regenerate
                    </Button>
                    <Button
                        size="sm"
                        className="gap-1.5"
                        onClick={() => {
                            const recommended = suggestions.find(
                                (s) => s.isRecommended,
                            );
                            if (recommended) {
                                handleApply(recommended.text);
                            }
                        }}
                    >
                        <CheckCircle className="size-4" />
                        Apply Recommended
                    </Button>
                </div>
            )}

            <CompareProvidersDialog
                translationKeyId={translationKeyId}
                targetLocale={targetLocale}
                providers={availableProviders}
                open={compareOpen}
                onOpenChange={setCompareOpen}
                onApply={handleApply}
            />
        </>
    );
}
