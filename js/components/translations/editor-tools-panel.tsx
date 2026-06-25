import {
    EditorToolsPanel as BaseEditorToolsPanel,
    type EditorTab,
} from '@free/components/translations/editor-tools-panel';
import { Book2, ChatSquare, Shield, Stars } from '@free/lib/icons';
import type { SimilarKey, TranslationComment } from '@free/types';
import { AiReviewTab } from '@/components/translations/ai-review-tab';
import { AiTranslateTab } from '@/components/translations/ai-translate-tab';
import { CommentsTab } from '@/components/translations/comments-tab';
import { GlossaryTab } from '@/components/translations/glossary-tab';

interface GlossaryEntry {
    term: string;
    translation: string;
    context: string | null;
}

interface EditorToolsPanelProps {
    translationKeyId: number;
    translationId: number | null;
    targetLocale: string;
    sourceText: string;
    hasContextNote: boolean;
    similarKeys: SimilarKey[];
    glossaryEntries: GlossaryEntry[];
    comments: TranslationComment[];
    onApplyTranslation: (text: string) => void;
    onCommentPosted: (comment: TranslationComment) => void;
}

export function EditorToolsPanel({
    translationKeyId,
    translationId,
    targetLocale,
    sourceText,
    hasContextNote,
    similarKeys = [],
    glossaryEntries = [],
    comments = [],
    onApplyTranslation,
    onCommentPosted,
}: EditorToolsPanelProps) {
    const tabsBefore: EditorTab[] = [
        {
            value: 'ai',
            label: 'AI Translate',
            icon: <Stars className="size-4" />,
            content: (
                <AiTranslateTab
                    translationKeyId={translationKeyId}
                    targetLocale={targetLocale}
                    sourceText={sourceText}
                    hasContextNote={hasContextNote}
                    onApply={onApplyTranslation}
                />
            ),
            contentClassName: 'flex min-h-0 flex-1 flex-col overflow-hidden',
        },
        {
            value: 'review',
            label: 'Review',
            icon: <Shield className="size-4" />,
            content: (
                <AiReviewTab
                    translationKeyId={translationKeyId}
                    targetLocale={targetLocale}
                    onApplySuggestion={onApplyTranslation}
                />
            ),
            contentClassName: 'flex min-h-0 flex-1 flex-col overflow-hidden',
        },
    ];

    const tabsAfter: EditorTab[] = [
        {
            value: 'comments',
            label: 'Comments',
            icon: <ChatSquare className="size-4" />,
            count: comments.length,
            content: (
                <CommentsTab
                    comments={comments}
                    translationId={translationId}
                    onCommentPosted={onCommentPosted}
                />
            ),
            contentClassName: 'flex min-h-0 flex-1 flex-col overflow-hidden',
        },
        {
            value: 'glossary',
            label: 'Glossary',
            icon: <Book2 className="size-4" />,
            count: glossaryEntries.length,
            content: <GlossaryTab entries={glossaryEntries} />,
        },
    ];

    return (
        <BaseEditorToolsPanel
            similarKeys={similarKeys}
            onApplyTranslation={onApplyTranslation}
            defaultTab="ai"
            tabsBefore={tabsBefore}
            tabsAfter={tabsAfter}
        />
    );
}
