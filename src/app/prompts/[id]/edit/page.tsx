import { notFound, redirect } from "next/navigation";

import { PromptForm } from "@/components/prompt/prompt-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type EditPromptPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPromptPage({ params }: EditPromptPageProps) {
  const routeParams = await params;
  const session = await auth();
  if (!session?.user) {
    redirect("/");
  }

  const prompt = await prisma.prompt.findUnique({
    where: { id: routeParams.id },
    include: {
      tags: { include: { tag: true } },
    },
  });
  if (!prompt || prompt.ownerId !== session.user.id) {
    notFound();
  }

  const initialValues = {
    title: prompt.title,
    summary: prompt.summary ?? "",
    content: prompt.content,
    tags: prompt.tags.map((row) => row.tag.name).join(", "),
    visibility: prompt.visibility,
    promptType: prompt.promptType,
    modelProvider: prompt.modelProvider ?? "",
    modelType: prompt.modelType ?? "",
    modelName: prompt.modelName ?? "",
    modelVersion: prompt.modelVersion ?? "",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit prompt</h1>
        <p className="text-muted-foreground">Updates override the previous version and mark it as edited.</p>
      </div>
      <PromptForm mode="edit" promptId={prompt.id} initialValues={initialValues} />
    </div>
  );
}
