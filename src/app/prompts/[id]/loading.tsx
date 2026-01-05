import { Skeleton } from "@/components/ui/skeleton";

export default function PromptLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
