import { prisma } from "@/lib/prisma";
import { slugifyTag } from "@/lib/slug";

export async function upsertTags(tagNames: string[], userId: string) {
  const sanitized = Array.from(new Set(tagNames.map((tag) => tag.trim()).filter(Boolean)));
  if (!sanitized.length) {
    return [];
  }

  const tags = await Promise.all(
    sanitized.map((name) =>
      prisma.tag.upsert({
        where: { slug: slugifyTag(name) },
        update: { name },
        create: {
          name,
          slug: slugifyTag(name),
          createdById: userId,
        },
      }),
    ),
  );

  return tags;
}
