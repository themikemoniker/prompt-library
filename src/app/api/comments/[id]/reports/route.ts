import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validation";

export async function POST(request: Request, context: unknown) {
  const { params } = context as { params: { id: string } };
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const comment = await prisma.promptComment.findUnique({
    where: { id: params.id },
    include: {
      prompt: { select: { visibility: true, ownerId: true } },
    },
  });
  if (!comment) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }
  if (comment.prompt.visibility === "PRIVATE" && comment.prompt.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const json = await request.json();
  const parsed = reportSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const report = await prisma.commentReport.upsert({
    where: {
      commentId_userId: {
        commentId: params.id,
        userId: session.user.id,
      },
    },
    update: {
      reason: parsed.data.reason,
      createdAt: new Date(),
    },
    create: {
      commentId: params.id,
      userId: session.user.id,
      reason: parsed.data.reason,
    },
  });

  return NextResponse.json({ report });
}
