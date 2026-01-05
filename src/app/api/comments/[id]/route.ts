import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(_request: Request, context: unknown) {
  const { params } = context as { params: { id: string } };
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const comment = await prisma.promptComment.findUnique({
    where: { id: params.id },
    include: { prompt: { select: { ownerId: true } } },
  });
  if (!comment) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }

  const canDelete =
    comment.userId === session.user.id ||
    comment.prompt.ownerId === session.user.id ||
    session.user.role === "ADMIN";

  if (!canDelete) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const deleted = await prisma.promptComment.update({
    where: { id: params.id },
    data: {
      deletedAt: new Date(),
      content: "",
    },
  });

  return NextResponse.json({ comment: deleted });
}
