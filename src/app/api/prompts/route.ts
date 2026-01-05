import { PromptVisibility } from "@prisma/client";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { listPrompts } from "@/lib/prompt-service";
import { prisma } from "@/lib/prisma";
import { upsertTags } from "@/lib/tags";
import { promptToDto } from "@/lib/mappers";
import { promptFormSchema, promptQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  const session = await auth();
  const url = new URL(request.url);
  const searchParams = Object.fromEntries(url.searchParams.entries());
  const parsed = promptQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { items, nextCursor } = await listPrompts({
    ...parsed.data,
    visibility: PromptVisibility.PUBLIC,
    viewerId: session?.user.id,
  });

  return NextResponse.json({ prompts: items.map(promptToDto), nextCursor });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const json = await request.json();
  const parsed = promptFormSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const tags = await upsertTags(parsed.data.tags ?? [], session.user.id);

  const prompt = await prisma.prompt.create({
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
      ownerId: session.user.id,
      stats: {
        create: {},
      },
      tags: {
        create: tags.map((tag) => ({
          tag: {
            connect: { id: tag.id },
          },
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

  return NextResponse.json({ prompt: promptToDto(prompt) });
}
