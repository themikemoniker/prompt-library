"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FilterValues = {
  q: string;
  tag: string;
  modelProvider: string;
  modelType: string;
  modelName: string;
  modelVersion: string;
  sort: "newest" | "top" | "top_week";
};

const modelTypeOptions = [
  { label: "Any", value: "" },
  { label: "Chat", value: "chat" },
  { label: "Text", value: "text" },
  { label: "Image", value: "image" },
  { label: "Audio", value: "audio" },
  { label: "Agent", value: "agent" },
];

const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Top rated", value: "top" },
  { label: "Top (7 days)", value: "top_week" },
];

type ExploreFiltersProps = {
  initialValues: FilterValues;
};

export function ExploreFilters({ initialValues }: ExploreFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [values, setValues] = useState(initialValues);

  const dirty = useMemo(
    () =>
      Object.entries(values).some(
        ([key, value]) => value !== (initialValues as Record<string, string>)[key],
      ),
    [values, initialValues],
  );

  const handleChange = (key: keyof FilterValues, value: string) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    (Object.keys(values) as (keyof FilterValues)[]).forEach((key) => {
      const value = values[key];
      if (value) {
        params.set(key, value);
      }
    });
    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const handleReset = () => {
    setValues(initialValues);
    router.push(pathname);
  };

  return (
    <form
      className="grid gap-4 rounded-xl border bg-card p-4 text-sm md:grid-cols-2 lg:grid-cols-3"
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <Label htmlFor="q">Search</Label>
        <Input
          id="q"
          placeholder="Search title or content"
          value={values.q}
          onChange={(event) => handleChange("q", event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tag">Tag</Label>
        <Input
          id="tag"
          placeholder="automation, growth..."
          value={values.tag}
          onChange={(event) => handleChange("tag", event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="modelProvider">Model provider</Label>
        <Input
          id="modelProvider"
          placeholder="OpenAI, Anthropic..."
          value={values.modelProvider}
          onChange={(event) => handleChange("modelProvider", event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="modelType">Model type</Label>
        <select
          id="modelType"
          className={cn(
            "h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          )}
          value={values.modelType}
          onChange={(event) => handleChange("modelType", event.target.value)}
        >
          {modelTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="modelName">Model name</Label>
        <Input
          id="modelName"
          placeholder="gpt-4o, claude-3.5..."
          value={values.modelName}
          onChange={(event) => handleChange("modelName", event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="modelVersion">Model version</Label>
        <Input
          id="modelVersion"
          placeholder="2024-05-13"
          value={values.modelVersion}
          onChange={(event) => handleChange("modelVersion", event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="sort">Sort by</Label>
        <select
          id="sort"
          className={cn(
            "h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          )}
          value={values.sort}
          onChange={(event) => handleChange("sort", event.target.value as FilterValues["sort"])}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-2">
        <Button type="submit" className="flex-1">
          Apply
        </Button>
        <Button type="button" variant="ghost" onClick={handleReset} disabled={!dirty}>
          Reset
        </Button>
      </div>
    </form>
  );
}
