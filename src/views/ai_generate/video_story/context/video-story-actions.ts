"use server";

/**
 * Server Action for Video Story Generation
 *
 * Generates a complete video story by:
 * 1. Generating individual scene videos using fal.ai text-to-video API
 * 2. Uploading each generated video to GCP bucket
 * 3. Saving metadata to MongoDB
 * 4. Returning GCP URLs for download
 */

import { fal } from "@fal-ai/client";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
	createVideoStorySchema,
	type CreateVideoStoryInput,
} from "@/lib/validations";
import { uploadGeneratedVideoToGCP } from "../../../../lib/actions/gcp-upload";
import { CreditRepository } from "@/repositories/credit-repository";

// Configure fal.ai client
fal.config({
	credentials: process.env.FAL_KEY,
});

// Result type for individual scene generation
export type SceneGenerationResult = {
	sceneNumber: number;
	prompt: string;
	videoUrl: string;
	gcpUrl?: string;
	videoId?: string;
	requestId: string;
	status: "success" | "error";
	error?: string;
};

// Result type for complete video story generation
export type VideoStoryGenerationResult =
	| {
			success: true;
			videoTitle: string;
			totalScenes: number;
			scenes: SceneGenerationResult[];
			uploadedToGCP: number;
			totalDuration: number;
	  }
	| {
			success: false;
			error: string;
			completedScenes?: number;
			totalScenes?: number;
	  };

/**
 * Generates a complete video story from scene prompts
 */
export async function generateVideoStory(
	input: CreateVideoStoryInput,
): Promise<VideoStoryGenerationResult> {
	try {
		// 1. Authenticate user
		const { userId } = await auth();
		if (!userId) {
			throw new Error("Unauthorized");
		}

		// 2. Validate environment variables
		if (!process.env.FAL_KEY) {
			console.error("❌ FAL_KEY environment variable is missing");
			throw new Error(
				"API configuration is missing. Please check your environment variables.",
			);
		}

		// 3. Validate input with Zod
		const validatedInput = createVideoStorySchema.parse(input);

		console.log("🎬 Starting Video Story Generation 2:", {
			userId,
			title: validatedInput.videoTitle,
			sceneCount: validatedInput.scenes.length,
			settings: {
				aspectRatio: validatedInput.aspectRatio,
				resolution: validatedInput.resolution,
				generateAudio: validatedInput.generateAudio,
			},
		});

		// 4. Generate videos for each scene
		const sceneResults: SceneGenerationResult[] = [];
		let uploadedCount = 0;

		for (let i = 0; i < validatedInput.scenes.length; i++) {
			const scene = validatedInput.scenes[i];
			const sceneNumber = i + 1;

			console.log(
				`🎥 Generating Scene ${sceneNumber}/${validatedInput.scenes.length}: "${scene.prompt}"`,
			);

			try {
				let url = "fal-ai/veo3/fast";
				switch (input.agentAI) {
					case "veo3":
						url = "fal-ai/veo3";
						break;
					case "veo3fast":
						url = "fal-ai/veo3/fast";
						break;
					case "kling":
						url = "fal-ai/kling-video/v2.6/pro/text-to-video";
						break;
					default:
						url = "fal-ai/veo3/fast";
						break;
				}
				// Generate video for this scene using fal.ai
				console.log(
					`⏳ Subscribing to FAL endpoint: ${url} for Scene ${sceneNumber}`,
				);
				const result = await fal.subscribe(url, {
					input: {
						prompt: scene.prompt,
						aspect_ratio: validatedInput.aspectRatio,
						duration: "8s", // Each scene is 8 seconds
						resolution: validatedInput.resolution,
						generate_audio: validatedInput.generateAudio,
						enhance_prompt: true,
						auto_fix: true,
					},
					logs: true,
					onQueueUpdate: (update) => {
						if (update.status === "IN_PROGRESS") {
							console.log(
								`📹 Scene ${sceneNumber} progress:`,
								update.logs?.map((log) => log.message).join(", "),
							);
						}
					},
				});

				// Validate API response
				if (
					!result ||
					!result.data ||
					!result.data.video ||
					!result.data.video.url
				) {
					throw new Error("Invalid response from video generation service");
				}

				console.log(
					`✅ Scene ${sceneNumber} generated successfully:`,
					result.data.video.url,
				);

				// Upload to GCP
				const gcpUploadResult = await uploadGeneratedVideoToGCP(
					result.data.video.url,
					`${validatedInput.videoTitle} - Scene ${sceneNumber}`,
					`Scene ${sceneNumber}: ${scene.prompt}`,
					`Video Story: ${validatedInput.videoTitle}`,
					`Multi-scene AI generated video story with ${validatedInput.scenes.length} scenes`,
					{
						generationType: "text-to-video",
						generationPrompt: scene.prompt,
						generationSettings: {
							aspectRatio: validatedInput.aspectRatio,
							resolution: validatedInput.resolution,
							duration: "8s",
							generateAudio: validatedInput.generateAudio,
						},
						requestId: result.requestId,
						originalVideoUrl: result.data.video.url,
					},
				);

				if (gcpUploadResult.success) {
					uploadedCount++;
					console.log(
						`☁️ Scene ${sceneNumber} uploaded to GCP:`,
						gcpUploadResult.videoUrl,
					);
				} else {
					console.error(
						`❌ Scene ${sceneNumber} GCP upload failed:`,
						gcpUploadResult.error,
					);
				}

				console.log(
					`✅ Scene ${sceneNumber} processing complete. GCP URL:`,
					gcpUploadResult.success ? gcpUploadResult.videoUrl : "N/A",
				);

				sceneResults.push({
					sceneNumber,
					prompt: scene.prompt,
					videoUrl: result.data.video.url,
					gcpUrl: gcpUploadResult.success
						? gcpUploadResult.videoUrl
						: undefined,
					videoId: gcpUploadResult.success
						? gcpUploadResult.videoId
						: undefined,
					requestId: result.requestId,
					status: "success",
				});
			} catch (sceneError) {
				sceneResults.push({
					sceneNumber,
					prompt: scene.prompt,
					videoUrl: "",
					requestId: "",
					status: "error",
					error:
						sceneError instanceof Error
							? sceneError.message
							: "Failed to generate scene",
				});

				console.error(
					`❌ Scene ${sceneNumber} generation failed:`,
					sceneError instanceof Error ? sceneError : "Failed to generate scene",
				);

				return {
					success: false,
					error: "Failed to generate video story",
					completedScenes: 0,
					totalScenes: validatedInput.scenes.length,
				};

				// Continue with next scene even if this one fails
			}
		}

		// 5. Calculate total duration (8 seconds per scene)
		const totalDuration = validatedInput.scenes.length * 8;

		// 6. Revalidate paths
		revalidatePath("/dashboard");
		revalidatePath("/create-video-story");

		console.log("✅ Video Story Generation Complete:", {
			title: validatedInput.videoTitle,
			totalScenes: validatedInput.scenes.length,
			successfulScenes: sceneResults.filter((s) => s.status === "success")
				.length,
			uploadedToGCP: uploadedCount,
			totalDuration: `${totalDuration}s`,
		});

		await CreditRepository.deductCredits(userId, "video-story-creation", 1);

		return {
			success: true,
			videoTitle: validatedInput.videoTitle,
			totalScenes: validatedInput.scenes.length,
			scenes: sceneResults,
			uploadedToGCP: uploadedCount,
			totalDuration,
		};
	} catch (error) {
		console.error("❌ Video Story Generation failed:", error);

		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to generate video story",
		};
	}
}

/**
 * Generates a single scene video (useful for regenerating failed scenes)
 */
export async function regenerateScene(
	videoTitle: string,
	sceneNumber: number,
	prompt: string,
	settings: {
		aspectRatio: "16:9" | "9:16" | "1:1";
		resolution: "720p" | "1080p";
		generateAudio: boolean;
	},
): Promise<SceneGenerationResult> {
	try {
		const { userId } = await auth();
		if (!userId) {
			throw new Error("Unauthorized");
		}

		if (!process.env.FAL_KEY) {
			throw new Error("API configuration is missing");
		}

		console.log(`🔄 Regenerating Scene ${sceneNumber}: "${prompt}"`);

		// Generate video
		const result = await fal.subscribe("fal-ai/veo3/fast", {
			input: {
				prompt,
				aspect_ratio: settings.aspectRatio,
				duration: "8s",
				resolution: settings.resolution,
				generate_audio: settings.generateAudio,
				enhance_prompt: true,
				auto_fix: true,
			},
			logs: true,
			onQueueUpdate: (update) => {
				if (update.status === "IN_PROGRESS") {
					console.log(
						`📹 Scene ${sceneNumber} progress:`,
						update.logs?.map((log) => log.message).join(", "),
					);
				}
			},
		});

		if (
			!result ||
			!result.data ||
			!result.data.video ||
			!result.data.video.url
		) {
			throw new Error("Invalid response from video generation service");
		}

		// Upload to GCP
		const gcpUploadResult = await uploadGeneratedVideoToGCP(
			result.data.video.url,
			`${videoTitle} - Scene ${sceneNumber}`,
			`Scene ${sceneNumber}: ${prompt}`,
			`Video Story: ${videoTitle}`,
			undefined,
			{
				generationType: "text-to-video",
				generationPrompt: prompt,
				generationSettings: {
					aspectRatio: settings.aspectRatio,
					resolution: settings.resolution,
					duration: "8s",
					generateAudio: settings.generateAudio,
				},
				requestId: result.requestId,
				originalVideoUrl: result.data.video.url,
			},
		);

		return {
			sceneNumber,
			prompt,
			videoUrl: result.data.video.url,
			gcpUrl: gcpUploadResult.success ? gcpUploadResult.videoUrl : undefined,
			videoId: gcpUploadResult.success ? gcpUploadResult.videoId : undefined,
			requestId: result.requestId,
			status: "success",
		};
	} catch (error) {
		console.error(`❌ Scene ${sceneNumber} regeneration failed:`, error);

		return {
			sceneNumber,
			prompt,
			videoUrl: "",
			requestId: "",
			status: "error",
			error:
				error instanceof Error ? error.message : "Failed to regenerate scene",
		};
	}
}
