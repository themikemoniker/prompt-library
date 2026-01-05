import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PromptDto } from "@/lib/mappers";

import { RatingDisplay } from "./rating-display";

type PromptCardProps = {
  prompt: PromptDto;
};

export function PromptCard({ prompt }: PromptCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-start justify-between gap-4">
          <Link href={`/prompts/${prompt.id}`} className="hover:text-primary">
            {prompt.title}
          </Link>
          <span className="text-xs font-normal text-muted-foreground">
            {formatDistanceToNow(new Date(prompt.createdAt), { addSuffix: true })}
          </span>
        </CardTitle>
        {prompt.summary && <p className="text-sm text-muted-foreground">{prompt.summary}</p>}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {prompt.tags.map((tag) => (
            <Badge key={tag.id} variant="outline">
              #{tag.name}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>{prompt.modelProvider ?? "Model agnostic"}</span>
            {prompt.modelName && <span className="text-xs text-muted-foreground">• {prompt.modelName}</span>}
          </div>
          <RatingDisplay ratingHalf={prompt.stats.avgRatingHalf} count={prompt.stats.ratingCount} />
        </div>
        <div className="mt-auto text-sm text-muted-foreground">
          by <span className="font-medium text-foreground">{prompt.owner.name ?? "Anonymous"}</span>
        </div>
      </CardContent>
    </Card>
  );
}
