import { z } from "zod";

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
export type GenerateVideoInput = z.infer<typeof generateVideoSchema>;

// Image to video generation validation schema
export const generateImageToVideoSchema = z.object({
	prompt: z
		.string()
		.min(10, "Prompt must be at least 10 characters")
		.max(1000, "Prompt must be less than 1000 characters"),
	imageUrl: z
		.string()
		.min(1, "Image URL is required")
		.refine((url) => {
			// Allow data URLs, blob URLs for client-side, and regular URLs
			return (
				url.startsWith("data:image/") ||
				url.startsWith("blob:") ||
				url.startsWith("http://") ||
				url.startsWith("https://") ||
				url.startsWith("fal.media/")
			);
		}, "Must be a valid image URL or data URL"),
	aspectRatio: z.enum(["auto", "16:9", "9:16"]).default("auto"),
	duration: z.literal("8s").default("8s"), // Image-to-video only supports 8s
	generateAudio: z.boolean().default(true),
	resolution: z.enum(["720p", "1080p"]).default("720p"),
});

// Define the fal.ai video response structure
export type FalVideoResponse = {
	video: {
		url: string;
		content_type?: string;
		file_name?: string;
		file_size?: number;
		poster_url?: string;
	};
};

export type VideoGenerationResult =
	| {
			success: true;
			data: FalVideoResponse;
			requestId: string;
			videoUrl: string;
	  }
	| {
			success: false;
			error: string;
	  };

// Export TypeScript types for image-to-video
export type GenerateImageToVideoInput = z.infer<
	typeof generateImageToVideoSchema
>;

// Video upload validation schema
export const videoUploadSchema = z.object({
	title: z.string().min(1, "Title is required").max(255, "Title too long"),
	description: z.string().max(1000, "Description too long").optional(),
	listTitle: z
		.string()
		.min(1, "List title is required")
		.max(255, "List title too long"),
	listDescription: z.string().max(1000, "List description too long").optional(),
});

// File validation schema (for FormData validation)
export const videoFileSchema = z.object({
	name: z.string().min(1, "File name is required"),
	size: z.number().max(500 * 1024 * 1024, "File size must be less than 500MB"), // 500MB limit
	type: z
		.string()
		.refine((type) => type.startsWith("video/"), "File must be a video"),
});

// Export types for video upload
export type VideoUploadInput = z.infer<typeof videoUploadSchema>;
export type VideoFileInput = z.infer<typeof videoFileSchema>;

// Video story creation validation schema (multi-scene video generation)
export const createVideoStorySchema = z.object({
	videoTitle: z
		.string()
		.min(3, "Video title must be at least 3 characters")
		.max(255, "Video title must be less than 255 characters"),
	scenes: z
		.array(
			z.object({
				prompt: z
					.string()
					.min(10, "Scene prompt must be at least 10 characters")
					.max(500, "Scene prompt must be less than 500 characters"),
			})
		)
		.min(3, "Video story must have at least 3 scenes")
		.max(20, "Video story cannot exceed 20 scenes"),
	aspectRatio: z.enum(["16:9", "9:16", "1:1"]).default("16:9"),
	resolution: z.enum(["720p", "1080p"]).default("720p"),
	generateAudio: z.boolean().default(true),
	agentAI: z.enum(["veo3", "veo3fast", "seedance"]).default("veo3"), // AI agent selection
});

// Export TypeScript type for video story
export type CreateVideoStoryInput = z.infer<typeof createVideoStorySchema>;

// Video scene combination validation schema
export const combineVideoScenesSchema = z.object({
	videoTitle: z
		.string()
		.min(1, "Video title is required")
		.max(255, "Video title must be less than 255 characters"),
	scenes: z
		.array(
			z.object({
				videoUrl: z.string().url("Must be a valid video URL"),
				prompt: z.string().min(1, "Scene prompt is required"),
				sceneNumber: z.number().positive("Scene number must be positive"),
			})
		)
		.min(1, "At least one scene is required"),
	aspectRatio: z.enum(["16:9", "9:16", "1:1"]).default("16:9"),
	resolution: z.enum(["720p", "1080p"]).default("720p"),
});

// Export TypeScript type for combining video scenes
export type CombineVideoScenesInput = z.infer<typeof combineVideoScenesSchema>;

// Subscription update validation schema
export const updateSubscriptionSchema = z.object({
  plan: z.enum(['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'], {
    errorMap: () => ({ message: "Invalid subscription plan" }),
  }),
});

// Export TypeScript type for subscription update
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
