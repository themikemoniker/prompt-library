import { Badge } from "@/components/ui/badge";
import type { PromptDto } from "@/lib/mappers";

type PromptMetadataProps = {
  prompt: PromptDto;
};

export function PromptMetadata({ prompt }: PromptMetadataProps) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>Visibility: </span>
        <Badge variant="outline" className="uppercase">
          {prompt.visibility}
        </Badge>
        <span>Type: {prompt.promptType.toLowerCase()}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {prompt.tags.map((tag) => (
          <Badge key={tag.id} variant="secondary">
            #{tag.name}
          </Badge>
        ))}
        {!prompt.tags.length && (
          <p className="text-sm text-muted-foreground">No tags yet.</p>
        )}
      </div>
      <div className="grid gap-2 text-sm md:grid-cols-2">
        <div>
          <p className="text-muted-foreground">Model provider</p>
          <p className="font-medium">{prompt.modelProvider ?? "Any"}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Model type</p>
          <p className="font-medium">{prompt.modelType ?? "Not specified"}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Model name</p>
          <p className="font-medium">{prompt.modelName ?? "Not specified"}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Model version</p>
          <p className="font-medium">{prompt.modelVersion ?? "Not specified"}</p>
        </div>
      </div>
    </div>
  );
}
