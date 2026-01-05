import { prisma } from "@/lib/prisma";

const SEVEN_DAYS_MS = 1000 * 60 * 60 * 24 * 7;

export async function refreshPromptStats(promptId: string) {
  const [overall, recent] = await Promise.all([
    prisma.promptRating.aggregate({
      where: { promptId },
      _avg: { ratingHalf: true },
      _count: { _all: true },
    }),
    prisma.promptRating.aggregate({
      where: {
        promptId,
        createdAt: {
          gte: new Date(Date.now() - SEVEN_DAYS_MS),
        },
      },
      _avg: { ratingHalf: true },
      _count: { _all: true },
    }),
  ]);

  const avg = overall._avg.ratingHalf ? Math.round(overall._avg.ratingHalf) : 0;
  const recentAvg = recent._avg.ratingHalf ? Math.round(recent._avg.ratingHalf) : 0;

  await prisma.promptStats.upsert({
    where: { promptId },
    update: {
      avgRatingHalf: avg,
      ratingCount: overall._count._all,
      recentAvgRatingHalf: recentAvg,
      recentRatingCount: recent._count._all,
    },
    create: {
      promptId,
      avgRatingHalf: avg,
      ratingCount: overall._count._all,
      recentAvgRatingHalf: recentAvg,
      recentRatingCount: recent._count._all,
    },
  });
}
