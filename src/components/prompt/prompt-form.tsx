"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const visibilityOptions = ["PUBLIC", "PRIVATE"] as const;
type VisibilityValue = (typeof visibilityOptions)[number];

const promptTypeOptions = ["SINGLE", "CHAT"] as const;
type PromptTypeValue = (typeof promptTypeOptions)[number];

type PromptFormValues = {
  title: string;
  summary: string;
  content: string;
  tags: string;
  visibility: VisibilityValue;
  promptType: PromptTypeValue;
  modelProvider: string;
  modelType: string;
  modelName: string;
  modelVersion: string;
};

type PromptFormProps = {
  mode: "create" | "edit";
  promptId?: string;
  initialValues?: Partial<PromptFormValues>;
};

const defaultValues: PromptFormValues = {
  title: "",
  summary: "",
  content: "",
  tags: "",
  visibility: "PUBLIC",
  promptType: "SINGLE",
  modelProvider: "",
  modelType: "",
  modelName: "",
  modelVersion: "",
};

export function PromptForm({ mode, promptId, initialValues }: PromptFormProps) {
  const router = useRouter();
  const [values, setValues] = useState({ ...defaultValues, ...initialValues });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (key: keyof PromptFormValues, value: string) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      title: values.title,
      summary: values.summary,
      content: values.content,
      tags: values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      visibility: values.visibility,
      promptType: values.promptType,
      modelProvider: values.modelProvider,
      modelType: values.modelType,
      modelName: values.modelName,
      modelVersion: values.modelVersion,
    };

    const url = mode === "create" ? "/api/prompts" : `/api/prompts/${promptId}`;
    const method = mode === "create" ? "POST" : "PATCH";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Unable to save prompt. Please check your inputs.");
      setLoading(false);
      return;
    }
    const data = await response.json();
    router.push(`/prompts/${data.prompt.id}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={values.title}
            onChange={(event) => handleChange("title", event.target.value)}
            placeholder="Creative brief assistant"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="visibility">Visibility</Label>
          <select
            id="visibility"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            value={values.visibility}
            onChange={(event) => handleChange("visibility", event.target.value as VisibilityValue)}
          >
            {visibilityOptions.map((option) => (
              <option key={option} value={option}>
                {option.charAt(0) + option.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="promptType">Prompt type</Label>
          <select
            id="promptType"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            value={values.promptType}
            onChange={(event) => handleChange("promptType", event.target.value as PromptTypeValue)}
          >
            {promptTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option.toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            value={values.tags}
            onChange={(event) => handleChange("tags", event.target.value)}
            placeholder="automation, growth, marketing"
          />
          <p className="text-xs text-muted-foreground">Comma separated values.</p>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="summary">Summary</Label>
        <Textarea
          id="summary"
          value={values.summary}
          onChange={(event) => handleChange("summary", event.target.value)}
          placeholder="Short description shown in cards."
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="content">Prompt (Markdown)</Label>
        <Textarea
          id="content"
          className="min-h-[240px]"
          value={values.content}
          onChange={(event) => handleChange("content", event.target.value)}
          placeholder="Write your prompt here..."
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="modelProvider">Model provider</Label>
          <Input
            id="modelProvider"
            value={values.modelProvider}
            onChange={(event) => handleChange("modelProvider", event.target.value)}
            placeholder="OpenAI, Anthropic..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="modelType">Model type</Label>
          <Input
            id="modelType"
            value={values.modelType}
            onChange={(event) => handleChange("modelType", event.target.value)}
            placeholder="chat, text, agent..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="modelName">Model name</Label>
          <Input
            id="modelName"
            value={values.modelName}
            onChange={(event) => handleChange("modelName", event.target.value)}
            placeholder="gpt-4o, claude-3.5..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="modelVersion">Model version</Label>
          <Input
            id="modelVersion"
            value={values.modelVersion}
            onChange={(event) => handleChange("modelVersion", event.target.value)}
            placeholder="2024-05-13"
          />
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loading}>
        {loading ? "Saving..." : mode === "create" ? "Publish prompt" : "Save changes"}
      </Button>
    </form>
  );
}
