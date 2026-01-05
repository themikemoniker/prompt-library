"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

import { CommentForm } from "@/components/comments/comment-form";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { CommentDto } from "@/lib/comment-service";
import { MAX_COMMENT_DEPTH } from "@/lib/constants";

type CommentThreadProps = {
  promptId: string;
  initialComments: CommentDto[];
  currentUserId?: string;
  promptOwnerId: string;
  isAdmin: boolean;
};

function buildInitials(name?: string | null) {
  return name?.slice(0, 2).toUpperCase() ?? "U";
}

function insertComment(tree: CommentDto[], parentId: string | null, newComment: CommentDto): CommentDto[] {
  if (!parentId) {
    return [newComment, ...tree];
  }
  return tree.map((comment) => {
    if (comment.id === parentId) {
      return {
        ...comment,
        replies: [newComment, ...comment.replies],
      };
    }
    return {
      ...comment,
      replies: insertComment(comment.replies, parentId, newComment),
    };
  });
}

function updateComment(
  tree: CommentDto[],
  commentId: string,
  updater: (comment: CommentDto) => CommentDto,
): CommentDto[] {
  return tree.map((comment) => {
    if (comment.id === commentId) {
      return updater(comment);
    }
    return {
      ...comment,
      replies: updateComment(comment.replies, commentId, updater),
    };
  });
}

export function CommentThread({
  promptId,
  initialComments,
  currentUserId,
  promptOwnerId,
  isAdmin,
}: CommentThreadProps) {
  const [comments, setComments] = useState<CommentDto[]>(initialComments);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const postComment = async (content: string, parentId?: string | null) => {
    const response = await fetch(`/api/prompts/${promptId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, parentId }),
    });
    if (!response.ok) {
      throw new Error("Unable to post comment.");
    }
    const data = await response.json();
    const newComment: CommentDto = {
      id: data.comment.id,
      content: data.comment.content,
      parentId: data.comment.parentId,
      depth: data.comment.depth,
      createdAt: data.comment.createdAt,
      deletedAt: data.comment.deletedAt,
      user: data.comment.user,
      replies: [],
    };
    setComments((prev) => insertComment(prev, parentId ?? null, newComment));
  };

  const deleteComment = async (commentId: string) => {
    const response = await fetch(`/api/comments/${commentId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Unable to delete comment.");
    }
    setComments((prev) =>
      updateComment(prev, commentId, (comment) => ({
        ...comment,
        content: "",
        deletedAt: new Date().toISOString(),
      })),
    );
  };

  const reportComment = async (commentId: string) => {
    const reason = window.prompt("Tell us what is wrong with this comment:");
    if (!reason) return;
    const response = await fetch(`/api/comments/${commentId}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    if (!response.ok) {
      throw new Error("Unable to report comment.");
    }
  };

  const canInteract = Boolean(currentUserId);

  const handleDelete = async (commentId: string) => {
    try {
      await deleteComment(commentId);
    } catch {
      alert("Unable to delete comment.");
    }
  };

  const handleReport = async (commentId: string) => {
    try {
      await reportComment(commentId);
    } catch {
      alert("Unable to submit report.");
    }
  };

  const renderComment = (comment: CommentDto) => {
    const canReply = canInteract && comment.depth < MAX_COMMENT_DEPTH;
    const canDelete =
      currentUserId === comment.user.id || currentUserId === promptOwnerId || isAdmin;

    return (
      <li key={comment.id} className="space-y-2">
        <div className="flex gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={comment.user.image ?? ""} alt={comment.user.name ?? ""} />
            <AvatarFallback>{buildInitials(comment.user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">{comment.user.name ?? "User"}</p>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm">
              {comment.deletedAt ? (
                <span className="text-muted-foreground">This comment was deleted.</span>
              ) : (
                comment.content
              )}
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {canReply && (
                <button type="button" onClick={() => setReplyingTo(comment.id)}>
                  Reply
                </button>
              )}
              {canDelete && !comment.deletedAt && (
                <button type="button" onClick={() => void handleDelete(comment.id)}>
                  Delete
                </button>
              )}
              {currentUserId && (
                <button type="button" onClick={() => void handleReport(comment.id)}>
                  Report
                </button>
              )}
            </div>
          </div>
        </div>
        {replyingTo === comment.id && (
          <div className="ml-11">
            <CommentForm
              submitLabel="Reply"
              onSubmit={(value) => postComment(value, comment.id)}
              onCancel={() => setReplyingTo(null)}
              placeholder="Write a reply..."
              autoFocus
            />
          </div>
        )}
        {comment.replies.length > 0 && (
          <ul className="ml-11 border-l pl-4">
            {comment.replies.map((reply) => renderComment(reply))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <div>
        <h3 className="text-lg font-semibold">Comments</h3>
        <p className="text-sm text-muted-foreground">Share context, ask questions, or suggest improvements.</p>
      </div>
      {canInteract ? (
        <CommentForm submitLabel="Add comment" onSubmit={(value) => postComment(value)} />
      ) : (
        <p className="text-sm text-muted-foreground">Sign in to comment.</p>
      )}
      <ul className="space-y-4">{comments.map((comment) => renderComment(comment))}</ul>
      {!comments.length && <p className="text-sm text-muted-foreground">No comments yet.</p>}
    </section>
  );
}
