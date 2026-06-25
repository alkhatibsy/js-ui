import { EditorFooter } from '@free/components/translations/editor-footer';
import { EditorHeader } from '@free/components/translations/editor-header';
import { LanguageBar } from '@free/components/translations/language-bar';
import { SourcePanel } from '@free/components/translations/source-panel';
import { ValidationIssuesAlert } from '@free/components/translations/validation-issues-alert';
import { Button } from '@free/components/ui/button';
import { Separator } from '@free/components/ui/separator';
import { Textarea } from '@free/components/ui/textarea';
import { useEditorShortcuts } from '@free/hooks/use-editor-shortcuts';
import {
    AltArrowRight,
    CheckCircle,
    CloseCircle,
    Eye,
    History,
    ShieldCross,
} from '@free/lib/icons';
import type {
    BreadcrumbItem,
    Language,
    SimilarKey,
    SourceTranslation,
    TranslationComment,
    TranslationKey,
} from '@free/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useCallback, useRef, useState } from 'react';
import { EditorToolsPanel } from '@/components/translations/editor-tools-panel';
import { RejectDialog } from '@/components/translations/reject-dialog';
import { RevisionHistorySheet } from '@/components/translations/revision-history-sheet';
import TranslationKeySidebar from '@/components/translations/translation-key-sidebar';
import AppLayout from '@/layouts/app-layout';
import { index as languagesIndex } from '@/routes/ltu/languages';
import { edit, index as phrasesIndex, update } from '@/routes/ltu/phrases';
import { approve, requestReview } from '@/routes/ltu/reviews';

export interface QualityIssue {
    check: string;
    checkLabel: string;
    severity: 'error' | 'warning' | 'info';
    message: string;
    suggestion: string | null;
    autoFixable: boolean;
}

export interface QualityCheck {
    check: string;
    label: string;
}

interface GlossaryEntry {
    term: string;
    translation: string;
    context: string | null;
}

interface Workflow {
    enabled: boolean;
    canApprove: boolean;
    canEdit: boolean;
    saveStatus: string;
}

interface PageProps {
    language: Language;
    sourceLanguage: Language | null;
    sourceTranslation: SourceTranslation | null;
    translationKey: TranslationKey;
    translationIsEmpty: boolean;
    qualityIssues: QualityIssue[];
    qualityChecks: QualityCheck[];
    similarKeys: SimilarKey[];
    glossaryEntries: GlossaryEntry[];
    comments: TranslationComment[];
    previousKey: number | null;
    nextKey: number | null;
    workflow: Workflow;
    [key: string]: unknown;
}

export default function EditPhrase() {
    const {
        language,
        sourceLanguage,
        sourceTranslation,
        translationKey,
        translationIsEmpty,
        qualityIssues,
        qualityChecks,
        similarKeys = [],
        glossaryEntries = [],
        comments: initialComments = [],
        previousKey,
        nextKey,
        workflow,
    } = usePage<PageProps>().props;

    const currentTranslation = translationKey.translations[0];
    const currentStatus = currentTranslation?.status ?? 'untranslated';
    const sourceText = sourceTranslation?.value ?? '';

    const [comments, setComments] =
        useState<TranslationComment[]>(initialComments);
    const [requestingReview, setRequestingReview] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Translations', href: languagesIndex().url },
        {
            title: language.name,
            href: phrasesIndex.url({ language: language.id }),
        },
        { title: `Edit "${translationKey.key}"`, href: '#' },
    ];

    const { data, setData, put, processing, recentlySuccessful, errors } =
        useForm({
            value: currentTranslation?.value ?? '',
        });

    const formRef = useRef<HTMLFormElement>(null);

    function handleSubmit(e: React.FormEvent): void {
        e.preventDefault();
        put(
            update.url({
                language: language.id,
                translationKey: translationKey.id,
            }),
            { preserveScroll: true },
        );
    }

    const previousHref = previousKey
        ? edit.url({ language: language.id, translationKey: previousKey })
        : null;
    const nextHref = nextKey
        ? edit.url({ language: language.id, translationKey: nextKey })
        : null;
    const backHref = phrasesIndex.url({ language: language.id });

    const handleSave = useCallback(() => formRef.current?.requestSubmit(), []);
    const handlePrevious = useCallback(
        () => previousHref && router.visit(previousHref),
        [previousHref],
    );
    const handleNext = useCallback(
        () => nextHref && router.visit(nextHref),
        [nextHref],
    );

    useEditorShortcuts({
        onSave: handleSave,
        onPrevious: previousHref ? handlePrevious : undefined,
        onNext: nextHref ? handleNext : undefined,
    });

    const [historyOpen, setHistoryOpen] = useState(false);
    const [rejectOpen, setRejectOpen] = useState(false);

    function handleRequestReview(): void {
        if (!currentTranslation || requestingReview) {
            return;
        }
        setRequestingReview(true);
        // Save the value first, then request review
        put(
            update.url({
                language: language.id,
                translationKey: translationKey.id,
            }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    router.post(
                        requestReview.url(currentTranslation.id),
                        {},
                        {
                            preserveScroll: true,
                            onFinish: () => setRequestingReview(false),
                        },
                    );
                },
                onError: () => setRequestingReview(false),
            },
        );
    }

    const showBanner = workflow.enabled && currentTranslation;
    const hasFeedback = currentTranslation?.reviewer_feedback;
    const showRequestReview =
        workflow.enabled &&
        workflow.canEdit &&
        currentTranslation &&
        data.value &&
        currentStatus !== 'needs_review';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit "${translationKey.key}"`} />

            <div className="flex h-full flex-1 overflow-hidden">
                <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                    <EditorHeader
                        translationKey={translationKey}
                        status={currentStatus}
                        previousHref={previousHref}
                        nextHref={nextHref}
                        backHref={backHref}
                        actions={
                            currentTranslation && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 gap-1.5 text-xs"
                                    onClick={() => setHistoryOpen(true)}
                                >
                                    <History className="size-3.5" />
                                    History
                                </Button>
                            )
                        }
                    />

                    {/* Editor */}
                    <div
                        className="grid shrink-0 border-b lg:grid-cols-[1fr_auto_1fr]"
                        style={{ maxHeight: '50vh' }}
                    >
                        <SourcePanel
                            language={sourceLanguage}
                            sourceText={sourceText}
                            contextNote={translationKey.context_note}
                            parameters={translationKey.parameters}
                            translationKeyId={translationKey.id}
                            onCopyToTranslation={() =>
                                setData('value', sourceText)
                            }
                        />

                        <div className="hidden items-center border-x bg-muted/30 px-1.5 lg:flex">
                            <AltArrowRight className="size-4 text-muted-foreground/40" />
                        </div>
                        <Separator className="lg:hidden" />

                        <div className="flex flex-col overflow-hidden">
                            <LanguageBar language={language} />

                            <div className="relative flex flex-1 flex-col overflow-hidden p-4">
                                <form
                                    ref={formRef}
                                    onSubmit={handleSubmit}
                                    className="flex flex-1 flex-col"
                                >
                                    <Textarea
                                        id="value"
                                        className="flex-1 resize-none border-0 p-0 text-sm shadow-none focus-visible:ring-0"
                                        dir={language.rtl ? 'rtl' : undefined}
                                        value={data.value}
                                        onChange={(e) =>
                                            setData('value', e.target.value)
                                        }
                                        placeholder={`Enter ${language.name} translation...`}
                                        rows={6}
                                    />
                                </form>

                                <ValidationIssuesAlert
                                    formError={errors.value}
                                    qualityIssues={qualityIssues}
                                />
                            </div>

                            {/* Review Status Banner */}
                            {showBanner && currentStatus === 'needs_review' && (
                                <div className="flex items-center gap-2 border-t bg-amber-50 px-4 py-2.5 dark:bg-amber-500/5">
                                    <span className="mr-auto text-xs font-medium text-amber-700 dark:text-amber-400">
                                        Pending review
                                    </span>
                                    {workflow.canApprove && (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-7 gap-1.5 text-xs"
                                                onClick={() =>
                                                    setRejectOpen(true)
                                                }
                                            >
                                                <CloseCircle className="size-3.5" />
                                                Reject
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="h-7 gap-1.5 text-xs"
                                                onClick={() =>
                                                    router.post(
                                                        approve.url(
                                                            currentTranslation.id,
                                                        ),
                                                        {},
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                            >
                                                <CheckCircle className="size-3.5" />
                                                Approve
                                            </Button>
                                        </>
                                    )}
                                </div>
                            )}

                            {showBanner && currentStatus === 'approved' && (
                                <div className="flex items-center gap-2 border-t bg-emerald-50 px-4 py-2.5 dark:bg-emerald-500/5">
                                    <CheckCircle className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                        Approved
                                    </span>
                                </div>
                            )}

                            {showBanner &&
                                hasFeedback &&
                                currentStatus !== 'needs_review' &&
                                currentStatus !== 'approved' && (
                                    <div className="flex items-center gap-2 border-t bg-red-50 px-4 py-2 dark:bg-red-500/5">
                                        <ShieldCross className="size-3.5 shrink-0 text-red-600 dark:text-red-400" />
                                        <span className="truncate text-xs text-red-700 dark:text-red-400">
                                            <span className="font-medium">
                                                Changes requested:
                                            </span>{' '}
                                            {
                                                currentTranslation.reviewer_feedback
                                            }
                                        </span>
                                    </div>
                                )}

                            <EditorFooter
                                backHref={backHref}
                                processing={processing}
                                recentlySuccessful={recentlySuccessful}
                                onSubmit={handleSave}
                                submitLabel={
                                    workflow.enabled
                                        ? workflow.canApprove
                                            ? 'Save & Approve'
                                            : 'Save for Review'
                                        : 'Save Translation'
                                }
                                extraActions={
                                    showRequestReview ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-7 gap-1.5 text-xs"
                                            disabled={requestingReview}
                                            onClick={handleRequestReview}
                                        >
                                            <Eye className="size-3.5" />
                                            {requestingReview
                                                ? 'Requesting...'
                                                : 'Request Review'}
                                        </Button>
                                    ) : undefined
                                }
                            />
                        </div>
                    </div>

                    <EditorToolsPanel
                        translationKeyId={translationKey.id}
                        translationId={currentTranslation?.id ?? null}
                        targetLocale={language.code}
                        sourceText={sourceText}
                        hasContextNote={!!translationKey.context_note}
                        similarKeys={similarKeys}
                        glossaryEntries={glossaryEntries}
                        comments={comments}
                        onApplyTranslation={(text) => setData('value', text)}
                        onCommentPosted={(comment) =>
                            setComments((prev) => [...prev, comment])
                        }
                    />
                </div>

                <TranslationKeySidebar
                    translationKey={translationKey}
                    status={currentStatus}
                    qualityIssues={qualityIssues}
                    qualityChecks={qualityChecks}
                    translationIsEmpty={translationIsEmpty}
                />
            </div>

            {currentTranslation && (
                <RevisionHistorySheet
                    translationId={currentTranslation.id}
                    translationKey={translationKey.key}
                    languageName={language.name}
                    currentValue={data.value}
                    open={historyOpen}
                    onOpenChange={setHistoryOpen}
                    onRollback={() => router.reload()}
                />
            )}

            {currentTranslation && (
                <RejectDialog
                    translationId={currentTranslation.id}
                    open={rejectOpen}
                    onOpenChange={setRejectOpen}
                />
            )}
        </AppLayout>
    );
}
