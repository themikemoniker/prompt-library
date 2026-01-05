"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { PromptDto } from "@/lib/mappers";

import { PromptCard } from "./prompt-card";

type FeedFilters = {
  q: string;
  tag: string;
  modelProvider: string;
  modelType: string;
  modelName: string;
  modelVersion: string;
  sort: "newest" | "top" | "top_week";
};

type PromptFeedProps = {
  initialPrompts: PromptDto[];
  initialCursor: string | null;
  filters: FeedFilters;
};

export function PromptFeed({ initialPrompts, initialCursor, filters }: PromptFeedProps) {
  const [prompts, setPrompts] = useState(initialPrompts);
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMore = async () => {
    if (!cursor || loading) return;
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    (Object.keys(filters) as (keyof FeedFilters)[]).forEach((key) => {
      if (filters[key]) {
        params.set(key, filters[key]);
      }
    });
    params.set("cursor", cursor);
    const response = await fetch(`/api/prompts?${params.toString()}`);
    if (!response.ok) {
      setError("Unable to load more prompts.");
      setLoading(false);
      return;
    }
    const data = (await response.json()) as { prompts: PromptDto[]; nextCursor?: string | null };
    setPrompts((prev) => [...prev, ...data.prompts]);
    setCursor(data.nextCursor ?? null);
    setLoading(false);
  };

  if (!prompts.length) {
    return (
      <div className="rounded-xl border border-dashed bg-card/30 p-12 text-center text-muted-foreground">
        No prompts match these filters yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        {prompts.map((prompt) => (
          <PromptCard key={prompt.id} prompt={prompt} />
        ))}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {cursor && (
        <div className="flex justify-center">
          <Button onClick={loadMore} disabled={loading}>
            {loading ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}
    </div>
  );
}
