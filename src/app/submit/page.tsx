import { redirect } from "next/navigation";

import { PromptForm } from "@/components/prompt/prompt-form";
import { auth } from "@/lib/auth";

export default async function SubmitPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Share a prompt</h1>
        <p className="text-muted-foreground">Add metadata so other builders can find and reuse it.</p>
      </div>
      <PromptForm mode="create" />
    </div>
  );
}
