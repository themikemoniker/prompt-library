import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-xl border bg-card p-10 text-center">
      <h1 className="text-3xl font-bold">Not found</h1>
      <p className="text-muted-foreground">
        The prompt you are looking for does not exist or you do not have access to it.
      </p>
      <Button asChild>
        <Link href="/">Back to explore</Link>
      </Button>
    </div>
  );
}
