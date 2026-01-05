import { PromptTag } from "@prisma/client";

import type { PromptWithMeta } from "@/lib/prompt-service";

export type PromptDto = ReturnType<typeof promptToDto>;

function formatTags(tags: (PromptTag & { tag: { id: string; name: string; slug: string } })[]) {
  return tags.map(({ tag }) => ({
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
  }));
}

export function promptToDto(prompt: PromptWithMeta) {
  return {
    id: prompt.id,
    title: prompt.title,
    summary: prompt.summary,
    content: prompt.content,
    visibility: prompt.visibility,
    promptType: prompt.promptType,
    modelProvider: prompt.modelProvider,
    modelType: prompt.modelType,
    modelName: prompt.modelName,
    modelVersion: prompt.modelVersion,
    createdAt: prompt.createdAt.toISOString(),
    updatedAt: prompt.updatedAt.toISOString(),
    editedAt: prompt.editedAt?.toISOString() ?? null,
    owner: {
      id: prompt.owner.id,
      name: prompt.owner.name,
      image: prompt.owner.image,
    },
    stats: {
      avgRatingHalf: prompt.stats?.avgRatingHalf ?? 0,
      ratingCount: prompt.stats?.ratingCount ?? 0,
      recentAvgRatingHalf: prompt.stats?.recentAvgRatingHalf ?? 0,
      recentRatingCount: prompt.stats?.recentRatingCount ?? 0,
    },
    tags: formatTags(prompt.tags),
    myRating: prompt.ratings?.[0]?.ratingHalf ?? null,
  };
}
