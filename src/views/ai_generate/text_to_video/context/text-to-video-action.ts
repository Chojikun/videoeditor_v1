"use server";

import { fal } from "@fal-ai/client";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import {
	generateVideoSchema,
	generateImageToVideoSchema,
	type GenerateVideoInput,
	type GenerateImageToVideoInput,
	type VideoGenerationResult,
} from "@/lib/validations";
import { CreditRepository } from "@/repositories/credit-repository";

export async function generateVideoFromPrompt(
	input: GenerateVideoInput,
): Promise<VideoGenerationResult> {
	try {
		// 1. Authentication check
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
		const validatedInput = generateVideoSchema.parse(input);

		// 4. ALWAYS LOG the prompt as requested
		console.log("🎬 Video Generation Request:");
		console.log(`User ID: ${userId}`);
		console.log(`Prompt: ${validatedInput.prompt}`);
		console.log(`Settings:`, {
			aspect_ratio: validatedInput.aspect_ratio,
			duration: validatedInput.duration,
			resolution: validatedInput.resolution,
			negative_prompt: validatedInput.negative_prompt,
			enhance_prompt: validatedInput.enhance_prompt,
			auto_fix: validatedInput.auto_fix,
			generate_audio: validatedInput.generate_audio,
			seed: validatedInput.seed,
		});

		// 5. Configure fal.ai client with error handling
		fal.config({
			credentials: process.env.FAL_KEY,
		});

		// 6. Call fal.ai API with enhanced error handling
		let result;
		try {
			result = await fal.subscribe("fal-ai/veo3/fast", {
				input: validatedInput,
				logs: true,
				onQueueUpdate: (update) => {
					if (update.status === "IN_PROGRESS") {
						console.log(
							"📹 Video generation progress:",
							update.logs?.map((log) => log.message).join(", "),
						);
					}
				},
			});
		} catch (apiError) {
			console.error("❌ fal.ai API error:", apiError);

			// Handle specific API errors
			if (apiError instanceof Error) {
				if (
					apiError.message.includes("401") ||
					apiError.message.includes("unauthorized")
				) {
					throw new Error(
						"Invalid API key. Please check your fal.ai credentials.",
					);
				}
				if (
					apiError.message.includes("429") ||
					apiError.message.includes("rate limit")
				) {
					throw new Error(
						"Rate limit exceeded. Please try again in a few minutes.",
					);
				}
				if (
					apiError.message.includes("402") ||
					apiError.message.includes("quota")
				) {
					throw new Error(
						"Insufficient credits. Please check your fal.ai account balance.",
					);
				}
				if (
					apiError.message.includes("network") ||
					apiError.message.includes("timeout")
				) {
					throw new Error(
						"Network error. Please check your internet connection and try again.",
					);
				}
			}

			throw new Error(
				"Failed to connect to video generation service. Please try again.",
			);
		}

		// 7. Validate API response
		if (
			!result ||
			!result.data ||
			!result.data.video ||
			!result.data.video.url
		) {
			console.error("❌ Invalid API response:", result);
			throw new Error("Invalid response from video generation service.");
		}

		await CreditRepository.deductCredits(userId, "text-to-video", 1);

		// 8. Log successful result
		console.log("✅ Video generation successful:", {
			requestId: result.requestId,
			videoUrl: result.data.video.url,
			userId,
			prompt: validatedInput.prompt,
		});

		return {
			success: true,
			data: result.data,
			requestId: result.requestId,
			videoUrl: result.data.video.url,
		};
	} catch (error) {
		// 7. Log error with prompt for debugging
		console.error("❌ Video generation failed:", {
			error: error instanceof Error ? error.message : "Unknown error",
			prompt: input.prompt,
			userId: (await auth()).userId,
		});

		if (error instanceof z.ZodError) {
			return {
				success: false,
				error: `Validation failed: ${error.issues.map((e) => e.message).join(", ")}`,
			};
		}

		return {
			success: false,
			error:
				error instanceof Error ? error.message : "Failed to generate video",
		};
	}
}
