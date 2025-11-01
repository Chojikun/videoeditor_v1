import { z } from "zod"

export const generateStorySchema = z.object({
  idea: z.string()
    .min(10, "Story idea must be at least 10 characters")
    .max(2000, "Story idea must be less than 2000 characters"),
  genre: z.enum(['action', 'drama', 'comedy', 'horror', 'scifi', 'fantasy', 'documentary'])
    .default('drama'),
  tone: z.enum(['serious', 'lighthearted', 'dark', 'inspirational', 'mysterious'])
    .default('serious'),
  numberOfScenes: z.number()
    .min(3, "Must have at least 3 scenes")
    .max(10, "Maximum 10 scenes")
    .default(5),
  targetAudience: z.string().max(100).optional(),
  additionalContext: z.string().max(500).optional(),
});

export const simpleStorySchema = z.object({
  prompt: z.string()
    .min(10, "Prompt must be at least 10 characters")
    .max(1000, "Prompt must be less than 1000 characters"),
});

export type GenerateStoryInput = z.infer<typeof generateStorySchema>;
export type SimpleStoryInput = z.infer<typeof simpleStorySchema>;

