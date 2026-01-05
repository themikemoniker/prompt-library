import { PromptType, PromptVisibility } from "@prisma/client";
import { z } from "zod";

import { HALF_RATING_MAX, HALF_RATING_MIN, TAG_LIMIT } from "@/lib/constants";

export const promptFormSchema = z.object({
  title: z.string().min(4).max(140),
  summary: z.string().max(280).optional().or(z.literal("")),
  content: z.string().min(20, "Prompt content must be at least 20 characters"),
  visibility: z.nativeEnum(PromptVisibility),
  promptType: z.nativeEnum(PromptType).default(PromptType.SINGLE),
  messages: z
    .string()
    .optional()
    .transform((value) => {
      if (!value) return null;
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : null;
      } catch {
        return null;
      }
    }),
  tags: z
    .array(z.string().min(1).max(32))
    .max(TAG_LIMIT)
    .optional()
    .default([]),
  modelProvider: z.string().max(64).optional().or(z.literal("")),
  modelType: z.string().max(64).optional().or(z.literal("")),
  modelName: z.string().max(64).optional().or(z.literal("")),
  modelVersion: z.string().max(64).optional().or(z.literal("")),
});

export const promptQuerySchema = z.object({
  cursor: z.string().optional(),
  q: z.string().optional(),
  tag: z.string().optional(),
  visibility: z.nativeEnum(PromptVisibility).optional(),
  sort: z.enum(["newest", "top", "top_week"]).optional(),
  modelProvider: z.string().optional(),
  modelType: z.string().optional(),
  modelName: z.string().optional(),
  modelVersion: z.string().optional(),
});

export const ratingSchema = z.object({
  ratingHalf: z.number().refine(
    (value) => Number.isInteger(value) && value >= HALF_RATING_MIN && value <= HALF_RATING_MAX,
    {
      message: "Rating must be between 1 and 5 stars",
    },
  ),
});

export const commentSchema = z.object({
  content: z.string().min(3).max(2000),
  parentId: z.string().optional(),
});

export const reportSchema = z.object({
  reason: z.string().min(5).max(500),
});
