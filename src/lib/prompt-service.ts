import { Prisma, PromptVisibility } from "@prisma/client";

import { PROMPT_PAGE_SIZE } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { slugifyTag } from "@/lib/slug";

export type PromptSort = "newest" | "top" | "top_week";

export type PromptWithMeta = Prisma.PromptGetPayload<{
  include: {
    owner: true;
    stats: true;
    tags: { include: { tag: true } };
    ratings: true;
  };
}>;

type BaseFilters = {
  ownerId?: string;
  visibility?: PromptVisibility;
  q?: string;
  tag?: string;
  modelProvider?: string;
  modelType?: string;
  modelName?: string;
  modelVersion?: string;
};

type PromptListArgs = BaseFilters & {
  sort?: PromptSort;
  cursor?: string;
  viewerId?: string;
};

const DEFAULT_SORT: PromptSort = "newest";

function decodeCursor(cursor?: string) {
  if (!cursor) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(cursor, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

function buildBaseWhere(filters: BaseFilters) {
  const where: Prisma.PromptWhereInput[] = [];
  if (filters.ownerId) {
    where.push({ ownerId: filters.ownerId });
  }
  if (filters.visibility) {
    where.push({ visibility: filters.visibility });
  }
  if (filters.q) {
    where.push({
      OR: [
        { title: { contains: filters.q, mode: "insensitive" } },
        { summary: { contains: filters.q, mode: "insensitive" } },
        { content: { contains: filters.q, mode: "insensitive" } },
      ],
    });
  }
  if (filters.tag) {
    const slug = slugifyTag(filters.tag);
    where.push({
      tags: {
        some: {
          tag: {
            OR: [{ slug }, { name: { equals: filters.tag, mode: "insensitive" } }],
          },
        },
      },
    });
  }
  if (filters.modelProvider) {
    where.push({ modelProvider: { equals: filters.modelProvider, mode: "insensitive" } });
  }
  if (filters.modelType) {
    where.push({ modelType: { equals: filters.modelType, mode: "insensitive" } });
  }
  if (filters.modelName) {
    where.push({ modelName: { equals: filters.modelName, mode: "insensitive" } });
  }
  if (filters.modelVersion) {
    where.push({ modelVersion: { equals: filters.modelVersion, mode: "insensitive" } });
  }

  if (!where.length) {
    return undefined;
  }

  return { AND: where } satisfies Prisma.PromptWhereInput;
}

function buildCursorWhere(sort: PromptSort, cursor?: string) {
  const parsed = decodeCursor(cursor);
  if (!parsed) {
    return undefined;
  }

  if (sort === "newest") {
    return {
      OR: [
        { createdAt: { lt: new Date(parsed.createdAt) } },
        { createdAt: new Date(parsed.createdAt), id: { lt: parsed.id } },
      ],
    } satisfies Prisma.PromptWhereInput;
  }

  if (sort === "top") {
    return {
      OR: [
        { stats: { avgRatingHalf: { lt: parsed.avgRatingHalf ?? 0 } } },
        {
          AND: [
            { stats: { avgRatingHalf: parsed.avgRatingHalf ?? 0 } },
            {
              OR: [
                { stats: { ratingCount: { lt: parsed.ratingCount ?? 0 } } },
                {
                  AND: [
                    { stats: { ratingCount: parsed.ratingCount ?? 0 } },
                    {
                      OR: [
                        { createdAt: { lt: new Date(parsed.createdAt) } },
                        { createdAt: new Date(parsed.createdAt), id: { lt: parsed.id } },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    } satisfies Prisma.PromptWhereInput;
  }

  return {
    OR: [
      { stats: { recentAvgRatingHalf: { lt: parsed.recentAvgRatingHalf ?? 0 } } },
      {
        AND: [
          { stats: { recentAvgRatingHalf: parsed.recentAvgRatingHalf ?? 0 } },
          {
            OR: [
              { stats: { recentRatingCount: { lt: parsed.recentRatingCount ?? 0 } } },
              {
                AND: [
                  { stats: { recentRatingCount: parsed.recentRatingCount ?? 0 } },
                  {
                    OR: [
                      { createdAt: { lt: new Date(parsed.createdAt) } },
                      { createdAt: new Date(parsed.createdAt), id: { lt: parsed.id } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  } satisfies Prisma.PromptWhereInput;
}

function buildOrder(sort: PromptSort): Prisma.Enumerable<Prisma.PromptOrderByWithRelationInput> {
  if (sort === "top") {
    return [
      { stats: { avgRatingHalf: "desc" } },
      { stats: { ratingCount: "desc" } },
      { createdAt: "desc" },
      { id: "desc" },
    ];
  }
  if (sort === "top_week") {
    return [
      { stats: { recentAvgRatingHalf: "desc" } },
      { stats: { recentRatingCount: "desc" } },
      { createdAt: "desc" },
      { id: "desc" },
    ];
  }
  return [
    { createdAt: "desc" },
    { id: "desc" },
  ];
}

function encodeCursor(sort: PromptSort, prompt: PromptWithMeta) {
  if (!prompt) return undefined;
  const payload: Record<string, unknown> = {
    id: prompt.id,
    createdAt: prompt.createdAt,
  };
  if (sort === "top") {
    payload.avgRatingHalf = prompt.stats?.avgRatingHalf ?? 0;
    payload.ratingCount = prompt.stats?.ratingCount ?? 0;
  }
  if (sort === "top_week") {
    payload.recentAvgRatingHalf = prompt.stats?.recentAvgRatingHalf ?? 0;
    payload.recentRatingCount = prompt.stats?.recentRatingCount ?? 0;
  }
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

export async function listPrompts(args: PromptListArgs) {
  const sort = args.sort ?? DEFAULT_SORT;
  const whereParts: Prisma.PromptWhereInput[] = [];
  const baseWhere = buildBaseWhere(args);
  if (baseWhere) {
    whereParts.push(baseWhere);
  }
  const cursorWhere = buildCursorWhere(sort, args.cursor);
  if (cursorWhere) {
    whereParts.push(cursorWhere);
  }
  const where: Prisma.PromptWhereInput | undefined = whereParts.length
    ? { AND: whereParts }
    : undefined;

  const ratingUserId = args.viewerId ?? "__none__";

  const prompts = await prisma.prompt.findMany({
    where,
    include: {
      owner: true,
      stats: true,
      tags: { include: { tag: true } },
      ratings: {
        where: { userId: ratingUserId },
        take: 1,
      },
    },
    orderBy: buildOrder(sort),
    take: PROMPT_PAGE_SIZE + 1,
  });

  const items = prompts.slice(0, PROMPT_PAGE_SIZE);
  const next =
    prompts.length > PROMPT_PAGE_SIZE ? encodeCursor(sort, prompts[PROMPT_PAGE_SIZE - 1]) : undefined;
  return {
    items,
    nextCursor: next,
  };
}

export async function getPromptById(id: string, viewerId?: string) {
  const prompt = await prisma.prompt.findUnique({
    where: { id },
    include: {
      owner: true,
      stats: true,
      tags: { include: { tag: true } },
      ratings: {
        where: { userId: viewerId ?? "__none__" },
        take: 1,
      },
    },
  });
  if (!prompt) {
    return null;
  }
  if (prompt.visibility === "PRIVATE" && prompt.ownerId !== viewerId) {
    return null;
  }
  return prompt;
}

export async function getUserPrompts(userId: string, viewerId: string) {
  if (userId !== viewerId) {
    return [];
  }
  return prisma.prompt.findMany({
    where: { ownerId: userId },
    include: {
      owner: true,
      stats: true,
      tags: { include: { tag: true } },
      ratings: {
        where: { userId },
        take: 1,
      },
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}
