import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getPromptById } from "@/lib/prompt-service";
import { prisma } from "@/lib/prisma";
import { refreshPromptStats } from "@/lib/stats";
import { ratingSchema } from "@/lib/validation";

export async function POST(request: Request, context: unknown) {
  const { params } = context as { params: { id: string } };
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const prompt = await getPromptById(params.id, session.user.id);
  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }

  const json = await request.json();
  const parsed = ratingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const rating = await prisma.promptRating.upsert({
    where: {
      promptId_userId: {
        promptId: params.id,
        userId: session.user.id,
      },
    },
    update: {
      ratingHalf: parsed.data.ratingHalf,
    },
    create: {
      promptId: params.id,
      userId: session.user.id,
      ratingHalf: parsed.data.ratingHalf,
    },
  });

  await refreshPromptStats(params.id);

  return NextResponse.json({ rating });
}
