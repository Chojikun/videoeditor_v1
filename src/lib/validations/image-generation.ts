import { z } from "zod"

export const generateImageSchema = z.object({
  prompt: z.string()
    .min(1, "Prompt is required")
    .max(2000, "Prompt must be less than 2000 characters"),
  image_size: z.enum([
    'square_hd',
    'square',
    'portrait_4_3',
    'portrait_16_9',
    'landscape_4_3',
    'landscape_16_9'
  ]).default('landscape_16_9'),
  num_inference_steps: z.number()
    .min(1, "Must be at least 1 step")
    .max(50, "Maximum 50 steps")
    .default(28),
  guidance_scale: z.number()
    .min(0, "Must be non-negative")
    .max(20, "Maximum guidance scale is 20")
    .default(3.5)
    .optional(),
  num_images: z.number()
    .min(1, "Must generate at least 1 image")
    .max(4, "Maximum 4 images per request")
    .default(1),
  enable_safety_checker: z.boolean().default(true),
  seed: z.number().optional(),
  output_format: z.enum(['jpeg', 'png']).default('jpeg'),
  videoListId: z.number().positive("Invalid video list ID").optional(),
});

export type GenerateImageInput = z.infer<typeof generateImageSchema>;

