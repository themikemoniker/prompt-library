import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { MAX_COMMENT_DEPTH } from "@/lib/constants";
import { getPromptById } from "@/lib/prompt-service";
import { prisma } from "@/lib/prisma";
import { commentSchema } from "@/lib/validation";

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
  const parsed = commentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  let depth = 1;
  if (parsed.data.parentId) {
    const parent = await prisma.promptComment.findUnique({
      where: { id: parsed.data.parentId },
      select: { promptId: true, depth: true },
    });
    if (!parent || parent.promptId !== params.id) {
      return NextResponse.json({ error: "Invalid parent comment" }, { status: 400 });
    }
    depth = parent.depth + 1;
    if (depth > MAX_COMMENT_DEPTH) {
      return NextResponse.json(
        { error: `Max reply depth of ${MAX_COMMENT_DEPTH} reached` },
        { status: 400 },
      );
    }
  }

  const comment = await prisma.promptComment.create({
    data: {
      promptId: params.id,
      userId: session.user.id,
      content: parsed.data.content,
      parentId: parsed.data.parentId,
      depth,
    },
    include: { user: true },
  });

  return NextResponse.json({ comment });
}
