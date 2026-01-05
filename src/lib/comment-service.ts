import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type CommentWithAuthor = Prisma.PromptCommentGetPayload<{
  include: { user: true };
}>;

export type NestedComment = CommentWithAuthor & { replies: NestedComment[] };

export type CommentDto = {
  id: string;
  content: string;
  depth: number;
  parentId: string | null;
  createdAt: string;
  deletedAt: string | null;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  replies: CommentDto[];
};

export async function getCommentsForPrompt(promptId: string) {
  const comments = await prisma.promptComment.findMany({
    where: { promptId },
    orderBy: { createdAt: "asc" },
    include: { user: true },
  });

  const byParent: Record<string, NestedComment[]> = {};
  comments.forEach((comment) => {
    const key = comment.parentId ?? "root";
    if (!byParent[key]) {
      byParent[key] = [];
    }
    byParent[key].push({ ...comment, replies: [] });
  });

  const attachReplies = (nodes: NestedComment[]): NestedComment[] =>
    nodes.map((node) => ({
      ...node,
      replies: attachReplies(byParent[node.id] ?? []),
    }));

  return attachReplies(byParent.root ?? []);
}

export function serializeComments(nodes: NestedComment[]): CommentDto[] {
  return nodes.map((node) => ({
    id: node.id,
    content: node.content,
    depth: node.depth,
    parentId: node.parentId,
    createdAt: node.createdAt.toISOString(),
    deletedAt: node.deletedAt ? node.deletedAt.toISOString() : null,
    user: {
      id: node.user.id,
      name: node.user.name,
      image: node.user.image,
    },
    replies: serializeComments(node.replies),
  }));
}
