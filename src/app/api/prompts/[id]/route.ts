import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getPromptById } from "@/lib/prompt-service";
import { prisma } from "@/lib/prisma";
import { upsertTags } from "@/lib/tags";
import { promptToDto } from "@/lib/mappers";
import { promptFormSchema } from "@/lib/validation";

export async function GET(_request: Request, context: unknown) {
  const { params } = context as { params: { id: string } };
  const session = await auth();
  const prompt = await getPromptById(params.id, session?.user.id);
  if (!prompt) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  return NextResponse.json({ prompt: promptToDto(prompt) });
}

export async function PATCH(request: Request, context: unknown) {
  const { params } = context as { params: { id: string } };
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const existing = await prisma.prompt.findUnique({
    where: { id: params.id },
    select: { ownerId: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
  if (existing.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const json = await request.json();
  const parsed = promptFormSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const tags = await upsertTags(parsed.data.tags ?? [], session.user.id);

  await prisma.promptTag.deleteMany({ where: { promptId: params.id } });

  const updated = await prisma.prompt.update({
    where: { id: params.id },
    data: {
      title: parsed.data.title,
      summary: parsed.data.summary || null,
      content: parsed.data.content,
      visibility: parsed.data.visibility,
      promptType: parsed.data.promptType,
      messages: parsed.data.messages ?? undefined,
      modelProvider: parsed.data.modelProvider || null,
      modelType: parsed.data.modelType || null,
      modelName: parsed.data.modelName || null,
      modelVersion: parsed.data.modelVersion || null,
      editedAt: new Date(),
      tags: {
        create: tags.map((tag) => ({
          tag: { connect: { id: tag.id } },
        })),
      },
    },
    include: {
      owner: true,
      stats: true,
      tags: { include: { tag: true } },
      ratings: {
        where: { userId: session.user.id },
        take: 1,
      },
    },
  });

  return NextResponse.json({ prompt: promptToDto(updated) });
}
