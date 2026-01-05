import { PromptVisibility } from "@prisma/client";

import { ExploreFilters } from "@/components/explore-filters";
import { PromptFeed } from "@/components/prompt/prompt-feed";
import { auth } from "@/lib/auth";
import { promptToDto } from "@/lib/mappers";
import { listPrompts } from "@/lib/prompt-service";

type HomeProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const allowedSort = new Set(["newest", "top", "top_week"]);

function extractParam(value?: string | string[]) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function Home({ searchParams }: HomeProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const session = await auth();
  const q = extractParam(resolvedSearchParams.q);
  const tag = extractParam(resolvedSearchParams.tag);
  const modelProvider = extractParam(resolvedSearchParams.modelProvider);
  const modelType = extractParam(resolvedSearchParams.modelType);
  const modelName = extractParam(resolvedSearchParams.modelName);
  const modelVersion = extractParam(resolvedSearchParams.modelVersion);
  const sortParam = extractParam(resolvedSearchParams.sort);
  const sort =
    sortParam && allowedSort.has(sortParam) ? (sortParam as "newest" | "top" | "top_week") : "newest";

  const { items, nextCursor } = await listPrompts({
    q,
    tag,
    modelProvider,
    modelType,
    modelName,
    modelVersion,
    sort,
    visibility: PromptVisibility.PUBLIC,
    viewerId: session?.user.id,
  });

  const initialFilters = {
    q: q ?? "",
    tag: tag ?? "",
    modelProvider: modelProvider ?? "",
    modelType: modelType ?? "",
    modelName: modelName ?? "",
    modelVersion: modelVersion ?? "",
    sort,
  };

  return (
    <div className="space-y-8">
      <ExploreFilters initialValues={initialFilters} />
      <PromptFeed
        initialPrompts={items.map(promptToDto)}
        initialCursor={nextCursor ?? null}
        filters={initialFilters}
      />
    </div>
  );
}
