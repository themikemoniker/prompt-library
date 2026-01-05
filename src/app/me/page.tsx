import { redirect } from "next/navigation";

import { PromptCard } from "@/components/prompt/prompt-card";
import { auth } from "@/lib/auth";
import { promptToDto } from "@/lib/mappers";
import { getUserPrompts } from "@/lib/prompt-service";

export default async function MyPromptsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/");
  }

  const prompts = await getUserPrompts(session.user.id, session.user.id);
  const items = prompts.map(promptToDto);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My prompts</h1>
        <p className="text-muted-foreground">All drafts, public and private.</p>
      </div>
      {items.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">You haven&apos;t added any prompts yet.</p>
      )}
    </div>
  );
}
