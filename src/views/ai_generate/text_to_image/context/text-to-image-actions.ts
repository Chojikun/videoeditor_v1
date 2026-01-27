"use server";

import { auth } from "@clerk/nextjs/server";
import { fal } from "@fal-ai/client";
import { Storage } from "@google-cloud/storage";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { validateGCPEnv } from "@/lib/env-validation";
import {
	generateImageSchema,
	type GenerateImageInput,
} from "@/lib/validations/image-generation";
import type { ImageGenerationResult } from "@/types/image-generation";
import { GeneratedImage } from "../../../../db/generated-image-schema";
import { CreditRepository } from "@/repositories/credit-repository";

// Action result type
export type TextToImageResult =
	| {
			success: true;
			imageUrl: string;
			gcpImageUrl: string;
			fileName: string;
			fileSize: number;
			imageId: string;
			width: number;
			height: number;
			seed: number;
			prompt: string;
	  }
	| {
			success: false;
			error: string;
			fieldErrors?: Record<string, string[]>;
	  };

/**
 * Generates an image from text prompt using fal.ai FLUX.1 [dev]
 * Then uploads it to GCP bucket and saves metadata to MongoDB
 */
export async function generateTextToImage(
	input: GenerateImageInput,
): Promise<TextToImageResult> {
	try {
		// 1. Authentication
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		// 2. Validate input with Zod
		const validatedInput = generateImageSchema.parse(input);

		// 3. ALWAYS LOG the prompt as requested
		console.log("🎨 Text-to-Image Generation Request:");
		console.log(`User ID: ${userId}`);
		console.log(`Prompt: ${validatedInput.prompt}`);
		console.log(`Settings:`, {
			image_size: validatedInput.image_size,
			num_inference_steps: validatedInput.num_inference_steps,
			guidance_scale: validatedInput.guidance_scale,
			num_images: validatedInput.num_images,
			output_format: validatedInput.output_format,
			seed: validatedInput.seed,
		});

		// 4. Validate GCP environment
		const gcpConfig = validateGCPEnv();

		// 5. Configure fal.ai client
		fal.config({
			credentials: process.env.FAL_KEY!,
		});

		// 6. Generate image using fal.ai FLUX.1 [dev]
		console.log("🔄 Generating image with fal.ai...");

		let result: any;
		try {
			result = await fal.subscribe("fal-ai/flux/dev", {
				input: {
					prompt: validatedInput.prompt,
					image_size: validatedInput.image_size,
					num_inference_steps: validatedInput.num_inference_steps,
					guidance_scale: validatedInput.guidance_scale,
					num_images: 1, // Always generate 1 image for simplicity
					enable_safety_checker: validatedInput.enable_safety_checker,
					seed: validatedInput.seed,
					output_format: validatedInput.output_format,
				},
				logs: true,
				onQueueUpdate: (update) => {
					if (update.status === "IN_PROGRESS") {
						update.logs?.map((log) => log.message).forEach(console.log);
					}
				},
			});
		} catch (apiError) {
			console.error("❌ fal.ai API error:", apiError);
			throw new Error("Failed to generate image. Please try again.");
		}

		// 7. Validate API response
		if (
			!result ||
			!result.data ||
			!result.data.images ||
			result.data.images.length === 0
		) {
			console.error("❌ Invalid API response:", result);
			return {
				success: false,
				error: "Invalid response from image generation service.",
			};
		}

		const generatedImage = result.data.images[0];
		console.log("✅ Image generated successfully:", generatedImage.url);

		// 8. Download image from fal.ai URL
		console.log("📥 Downloading image from fal.ai...");
		const imageResponse = await fetch(generatedImage.url);

		if (!imageResponse.ok) {
			return { success: false, error: "Failed to download generated image" };
		}

		const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
		const contentType = generatedImage.content_type || "image/jpeg";

		console.log("✅ Image downloaded, size:", imageBuffer.length, "bytes");

		// 9. Initialize GCP Storage
		const storage = new Storage({
			projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
			keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
		});

		const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET);

		// 10. Create user-specific folder path (imagefolder/userid)
		const userFolderPath = `images/${userId}`;

		// 11. Ensure user folder exists
		try {
			const gitkeepFile = bucket.file(`${userFolderPath}/.gitkeep`);
			const [exists] = await gitkeepFile.exists();

			if (!exists) {
				await gitkeepFile.save("", {
					metadata: {
						contentType: "text/plain",
						metadata: {
							createdBy: userId,
							purpose: "folder-marker",
						},
					},
				});
			}
		} catch (error) {
			console.error("Error creating user folder:", error);
			// Continue with upload even if folder creation fails
		}

		// 12. Generate unique filename
		const timestamp = Date.now();
		const sanitizedPrompt = validatedInput.prompt
			.substring(0, 50)
			.replace(/[^a-zA-Z0-9]/g, "_");
		const fileExtension = validatedInput.output_format || "jpg";
		const gcpFileName = `${userFolderPath}/${timestamp}-${sanitizedPrompt}.${fileExtension}`;

		// 13. Upload image to GCP
		console.log("📤 Uploading image to GCP bucket...");
		const gcpFile = bucket.file(gcpFileName);

		await gcpFile.save(imageBuffer, {
			metadata: {
				contentType,
				metadata: {
					originalUrl: generatedImage.url,
					uploadedBy: userId,
					uploadedAt: new Date().toISOString(),
					prompt: validatedInput.prompt,
					source: "ai-generated-flux-dev",
					requestId: result.requestId,
				},
			},
		});

		// 14. Make file publicly accessible
		await gcpFile.makePublic();

		// 15. Generate public URL
		const publicUrl = `https://storage.googleapis.com/${gcpConfig.GOOGLE_CLOUD_BUCKET}/${gcpFileName}`;

		console.log("✅ Image uploaded to GCP:", publicUrl);

		// 16. Connect to MongoDB and save image metadata
		await db();

		const newImage = await GeneratedImage.create({
			userId,
			prompt: validatedInput.prompt,
			imageUrl: publicUrl,
			gcpFileName,
			gcpFolderPath: userFolderPath,
			originalFileName: `${sanitizedPrompt}.${fileExtension}`,
			fileSize: imageBuffer.length,
			contentType,
			width: generatedImage.width,
			height: generatedImage.height,
			imageSize: validatedInput.image_size,
			numInferenceSteps: validatedInput.num_inference_steps,
			guidanceScale: validatedInput.guidance_scale,
			seed: result.data.seed,
			outputFormat: validatedInput.output_format,
			requestId: result.requestId,
			hasNsfwConcepts: result.data.has_nsfw_concepts?.[0] || false,
			inferenceTime: result.data.timings?.inference,
		});

		// 17. Revalidate paths
		revalidatePath("/text-to-image");
		revalidatePath("/dashboard");

		await CreditRepository.deductCredits(userId, "text-to-image", 1);

		console.log("✅ Text-to-image generation complete:", {
			imageId: newImage._id.toString(),
			gcpUrl: publicUrl,
			prompt: validatedInput.prompt.substring(0, 100) + "...",
			fileSize: `${(imageBuffer.length / 1024 / 1024).toFixed(2)} MB`,
			dimensions: `${generatedImage.width}x${generatedImage.height}`,
		});

		return {
			success: true,
			imageUrl: generatedImage.url, // Original fal.ai URL
			gcpImageUrl: publicUrl, // GCP public URL
			fileName: gcpFileName,
			fileSize: imageBuffer.length,
			imageId: newImage._id.toString(),
			width: generatedImage.width,
			height: generatedImage.height,
			seed: result.data.seed,
			prompt: validatedInput.prompt,
		};
	} catch (error) {
		console.error("❌ Text-to-image generation failed:", error);

		if (error instanceof Error) {
			return {
				success: false,
				error: error.message,
			};
		}

		return {
			success: false,
			error: "Failed to generate image. Please try again.",
		};
	}
}

/**
 * Get all generated images for the current user
 */
export async function getUserGeneratedImages() {
	try {
		const { userId } = await auth();
		if (!userId) {
			throw new Error("Unauthorized");
		}

		await db();

		const images = await GeneratedImage.find({ userId })
			.sort({ createdAt: -1 })
			.limit(50) // Limit to last 50 images
			.lean()
			.exec();

		return {
			success: true,
			data: images,
		};
	} catch (error) {
		console.error("Failed to fetch user images:", error);
		return {
			success: false,
			error: "Failed to fetch images",
		};
	}
}

/**
 * Delete a generated image from both GCP and MongoDB
 */
export async function deleteGeneratedImage(imageId: string) {
	try {
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		await db();

		// Get image details and verify ownership
		const image = await GeneratedImage.findOne({
			_id: imageId,
			userId,
		});

		if (!image) {
			return { success: false, error: "Image not found or access denied" };
		}

		// Delete from GCP if gcpFileName exists
		if (image.gcpFileName) {
			try {
				const gcpConfig = validateGCPEnv();
				const storage = new Storage({
					projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
					keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
				});

				const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET);
				await bucket.file(image.gcpFileName).delete();
				console.log("✅ Image deleted from GCP:", image.gcpFileName);
			} catch (gcpError) {
				console.warn(
					"⚠️ Failed to delete from GCP, continuing with DB deletion:",
					gcpError,
				);
			}
		}

		// Delete from database
		await GeneratedImage.findByIdAndDelete(imageId);

		revalidatePath("/text-to-image");
		revalidatePath("/dashboard");

		return { success: true };
	} catch (error) {
		console.error("Error deleting image:", error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Failed to delete image",
		};
	}
}

/**
 * Get image details by ID
 */
export async function getGeneratedImageById(imageId: string) {
	try {
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		await db();

		const image = await GeneratedImage.findOne({
			_id: imageId,
			userId,
		}).lean();

		if (!image) {
			return { success: false, error: "Image not found" };
		}

		return {
			success: true,
			data: image,
		};
	} catch (error) {
		console.error("Error fetching image:", error);
		return {
			success: false,
			error: "Failed to fetch image details",
		};
	}
}

/**
 * Search generated images by prompt
 */
export async function searchGeneratedImages(query: string) {
	try {
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		await db();

		// Simple text search using regex
		const images = await GeneratedImage.find({
			userId,
			prompt: { $regex: query, $options: "i" },
		})
			.sort({ createdAt: -1 })
			.limit(20)
			.lean();

		return {
			success: true,
			data: images,
		};
	} catch (error) {
		console.error("Error searching images:", error);
		return {
			success: false,
			error: "Failed to search images",
		};
	}
}

/**
 * Get user storage statistics
 */
export async function getUserStorageStats() {
	try {
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		await db();

		const stats = await GeneratedImage.aggregate([
			{ $match: { userId } },
			{
				$group: {
					_id: null,
					totalImages: { $sum: 1 },
					totalSize: { $sum: "$fileSize" },
					averageSize: { $avg: "$fileSize" },
					formats: { $addToSet: "$outputFormat" },
					sizes: { $addToSet: "$imageSize" },
				},
			},
		]);

		return {
			success: true,
			data: stats[0] || {
				totalImages: 0,
				totalSize: 0,
				averageSize: 0,
				formats: [],
				sizes: [],
			},
		};
	} catch (error) {
		console.error("Error fetching storage stats:", error);
		return {
			success: false,
			error: "Failed to fetch storage statistics",
		};
	}
}

/**
 * Update image metadata
 */
export async function updateGeneratedImage(
	imageId: string,
	updates: {
		prompt?: string;
		originalFileName?: string;
	},
) {
	try {
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		await db();

		const image = await GeneratedImage.findOneAndUpdate(
			{ _id: imageId, userId },
			{
				...updates,
				updatedAt: new Date(),
			},
			{ new: true, lean: true },
		);

		if (!image) {
			return { success: false, error: "Image not found" };
		}

		revalidatePath("/text-to-image");
		revalidatePath("/dashboard");

		return {
			success: true,
			data: image,
		};
	} catch (error) {
		console.error("Error updating image:", error);
		return {
			success: false,
			error: "Failed to update image",
		};
	}
}
