import { z } from "zod";

export const createVideoListSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
});

export const updateVideoListSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
});

export const deleteVideoListSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
});

// Video generation validation schemas
export const generateVideoSchema = z.object({
  prompt: z.string().min(1, "Prompt is required").max(1000, "Prompt too long"),
  aspect_ratio: z.enum(["16:9", "9:16", "1:1"]).optional().default("16:9"),
  duration: z.literal("8s").optional().default("8s"),
  resolution: z.enum(["720p", "1080p"]).optional().default("720p"),
  negative_prompt: z.string().optional(),
  enhance_prompt: z.boolean().optional().default(true),
  auto_fix: z.boolean().optional().default(true),
  generate_audio: z.boolean().optional().default(true),
  seed: z.number().optional(),
});

// Export TypeScript types from Zod schemas
export type CreateVideoListInput = z.infer<typeof createVideoListSchema>;
export type UpdateVideoListInput = z.infer<typeof updateVideoListSchema>;
export type DeleteVideoListInput = z.infer<typeof deleteVideoListSchema>;
export type GenerateVideoInput = z.infer<typeof generateVideoSchema>;

// Image to video generation validation schema
export const generateImageToVideoSchema = z.object({
  prompt: z.string()
    .min(10, "Prompt must be at least 10 characters")
    .max(1000, "Prompt must be less than 1000 characters"),
  imageUrl: z.string()
    .min(1, "Image URL is required")
    .refine((url) => {
      // Allow data URLs, blob URLs for client-side, and regular URLs
      return url.startsWith('data:image/') || 
             url.startsWith('blob:') || 
             url.startsWith('http://') || 
             url.startsWith('https://') ||
             url.startsWith('fal.media/');
    }, "Must be a valid image URL or data URL"),
  aspectRatio: z.enum(['auto', '16:9', '9:16']).default('auto'),
  duration: z.literal('8s').default('8s'), // Image-to-video only supports 8s
  generateAudio: z.boolean().default(true),
  resolution: z.enum(['720p', '1080p']).default('720p'),
});

// Define the fal.ai video response structure
export type FalVideoResponse = {
  video: {
    url: string;
    content_type?: string;
    file_name?: string;
    file_size?: number;
  };
};

export type VideoGenerationResult = {
  success: true;
  data: FalVideoResponse;
  requestId: string;
  videoUrl: string;
} | {
  success: false;
  error: string;
};

// Export TypeScript types for image-to-video
export type GenerateImageToVideoInput = z.infer<typeof generateImageToVideoSchema>;
