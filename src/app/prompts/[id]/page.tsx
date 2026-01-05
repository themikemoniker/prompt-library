import Link from "next/link";
import { notFound } from "next/navigation";

import { CommentThread } from "@/components/comments/comment-thread";
import { PromptMarkdown } from "@/components/prompt/prompt-markdown";
import { PromptMetadata } from "@/components/prompt/prompt-metadata";
import { ReportPromptButton } from "@/components/prompt/report-prompt-button";
import { RatingWidget } from "@/components/prompt/rating-widget";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getCommentsForPrompt, serializeComments } from "@/lib/comment-service";
import { promptToDto } from "@/lib/mappers";
import { getPromptById } from "@/lib/prompt-service";

type PromptPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PromptPage({ params }: PromptPageProps) {
  const routeParams = await params;
  const session = await auth();
  const prompt = await getPromptById(routeParams.id, session?.user.id);
  if (!prompt) {
    notFound();
  }
  const promptDto = promptToDto(prompt);
  const comments = await getCommentsForPrompt(prompt.id);
  const serializedComments = serializeComments(comments);
  const isOwner = session?.user.id === prompt.ownerId;
  const isAdmin = session?.user.role === "ADMIN";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            by {prompt.owner.name ?? "Anonymous"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight">{prompt.title}</h1>
          {prompt.summary && <p className="text-lg text-muted-foreground">{prompt.summary}</p>}
          {prompt.editedAt && (
            <p className="text-xs text-muted-foreground">
              Edited {new Date(prompt.editedAt).toLocaleDateString()}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
      {isOwner && (
        <Button asChild>
          <Link href={`/prompts/${prompt.id}/edit`}>Edit prompt</Link>
        </Button>
      )}
          <ReportPromptButton promptId={prompt.id} disabled={!session?.user} />
        </div>
      </div>

      <PromptMetadata prompt={promptDto} />

      <PromptMarkdown content={prompt.content} />

      <RatingWidget
        promptId={prompt.id}
        initialRating={promptDto.myRating}
        avgRatingHalf={promptDto.stats.avgRatingHalf}
        ratingCount={promptDto.stats.ratingCount}
        disabled={!session?.user}
      />

      <CommentThread
        promptId={prompt.id}
        initialComments={serializedComments}
        currentUserId={session?.user.id}
        promptOwnerId={prompt.ownerId}
        isAdmin={isAdmin}
      />
    </div>
  );
}
