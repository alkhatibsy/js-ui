import { Avatar, AvatarFallback } from '@free/components/ui/avatar';
import { Button } from '@free/components/ui/button';
import { Textarea } from '@free/components/ui/textarea';
import { apiPost } from '@free/lib/api';
import { CheckCircle, CloseCircle, Plain2 } from '@free/lib/icons';
import type { TranslationComment } from '@free/types';
import { useState } from 'react';
import { store as storeComment } from '@/routes/ltu/comments';

interface CommentsTabProps {
    comments: TranslationComment[];
    translationId: number | null;
    onCommentPosted: (comment: TranslationComment) => void;
}

const typeStyles: Record<
    string,
    { bg: string; icon: React.ReactNode; label: string }
> = {
    approval: {
        bg: 'bg-emerald-50 dark:bg-emerald-500/5',
        icon: (
            <CheckCircle className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        ),
        label: 'approved',
    },
    rejection: {
        bg: 'bg-red-50 dark:bg-red-500/5',
        icon: (
            <CloseCircle className="size-3.5 text-red-600 dark:text-red-400" />
        ),
        label: 'requested changes',
    },
    review_request: {
        bg: 'bg-amber-50 dark:bg-amber-500/5',
        icon: null,
        label: 'requested review',
    },
};

export function CommentsTab({
    comments,
    translationId,
    onCommentPosted,
}: CommentsTabProps) {
    const [commentText, setCommentText] = useState('');
    const [posting, setPosting] = useState(false);

    async function handlePost(): Promise<void> {
        if (!commentText.trim() || !translationId || posting) {
            return;
        }

        setPosting(true);

        try {
            const newComment = await apiPost<TranslationComment>(
                storeComment.url(translationId),
                { body: commentText },
            );
            onCommentPosted(newComment);
            setCommentText('');
        } finally {
            setPosting(false);
        }
    }

    return (
        <>
            <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-3">
                <span className="text-sm text-muted-foreground">
                    {comments.length} comment{comments.length !== 1 ? 's' : ''}{' '}
                    on this key
                </span>
            </div>
            <div className="flex-1 overflow-y-auto">
                {comments.length === 0 && (
                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                        No comments yet. Start the discussion.
                    </div>
                )}
                {comments.map((comment) => {
                    const style = typeStyles[comment.type];

                    if (style && comment.type !== 'comment') {
                        return (
                            <div
                                key={comment.id}
                                className={`flex items-center gap-2 border-b px-4 py-2.5 ${style.bg}`}
                            >
                                {style.icon}
                                <span className="text-xs text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                        {comment.userName}
                                    </span>{' '}
                                    {style.label}
                                    {comment.type === 'rejection' && (
                                        <>
                                            {': '}
                                            <span className="text-foreground/80">
                                                {comment.body}
                                            </span>
                                        </>
                                    )}
                                </span>
                                <span className="ml-auto text-xs text-muted-foreground/60">
                                    {comment.createdAt}
                                </span>
                            </div>
                        );
                    }

                    return (
                        <div
                            key={comment.id}
                            className="flex gap-3 border-b px-4 py-3"
                        >
                            <Avatar className="size-7 shrink-0">
                                <AvatarFallback className="text-xs">
                                    {comment.userInitials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <div className="mb-0.5 flex items-center gap-2">
                                    <span className="text-sm font-medium">
                                        {comment.userName}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {comment.createdAt}
                                    </span>
                                </div>
                                <p className="text-sm leading-relaxed text-foreground/80">
                                    {comment.body}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="shrink-0 border-t px-4 py-3">
                <div className="flex items-stretch gap-2">
                    <Textarea
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                handlePost();
                            }
                        }}
                        placeholder="Add a comment..."
                        className="min-h-9 flex-1 resize-none text-sm"
                        rows={1}
                        disabled={!translationId}
                    />
                    <Button
                        className="shrink-0 gap-1.5 self-stretch"
                        disabled={
                            !commentText.trim() || !translationId || posting
                        }
                        onClick={handlePost}
                    >
                        <Plain2 className="size-4" />
                        {posting ? 'Posting...' : 'Post'}
                    </Button>
                </div>
            </div>
        </>
    );
}
