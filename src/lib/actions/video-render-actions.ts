"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { Video } from "@/db/schema";
import { Storage } from "@google-cloud/storage";
import { validateGCPEnv } from "@/lib/env-validation";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";
import os from "os";

// Validation schema for video rendering (internal use only)
const renderVideoSchema = z.object({
	title: z
		.string()
		.min(1, "Title is required")
		.max(255, "Title must be less than 255 characters"),
	description: z
		.string()
		.max(1000, "Description must be less than 1000 characters")
		.optional(),
	listTitle: z
		.string()
		.min(1, "Category/List title is required")
		.max(255, "Category title must be less than 255 characters"),
	listDescription: z
		.string()
		.max(1000, "List description must be less than 1000 characters")
		.optional(),
	clips: z
		.array(
			z.object({
				id: z.string(),
				videoUrl: z.string().url("Must be a valid video URL"),
				title: z.string(),
				startTime: z.number().optional(),
				endTime: z.number().optional(),
				duration: z.number().optional(), // Duration from database
				transition: z
					.enum(["fade", "slide", "none"])
					.optional()
					.default("fade"),
				textOverlay: z.string().optional(),
			})
		)
		.min(1, "At least one clip is required"),
});

type RenderVideoInput = z.infer<typeof renderVideoSchema>;

export type RenderVideoResult =
	| {
			success: true;
			videoId: string;
			videoUrl: string;
	  }
	| {
			success: false;
			error: string;
			fieldErrors?: Record<string, string[]>;
	  };

/**
 * Renders a multi-video composition and uploads to GCP
 *
 * This function:
 * 1. Validates input
 * 2. Downloads all video clips
 * 3. Creates a concatenated video (for now, uses FFmpeg approach)
 * 4. Uploads to GCP
 * 5. Saves metadata to MongoDB
 */
export async function renderAndUploadVideo(
	input: RenderVideoInput
): Promise<RenderVideoResult> {
	try {
		// 1. Authenticate user
		const { userId } = await auth();
		if (!userId) {
			return { success: false, error: "Unauthorized" };
		}

		// 2. Validate input
		const validation = renderVideoSchema.safeParse(input);
		if (!validation.success) {
			return {
				success: false,
				error: "Validation failed",
				fieldErrors: validation.error.flatten().fieldErrors,
			};
		}

		const validatedInput = validation.data;

		// 3. Validate GCP environment
		const gcpConfig = validateGCPEnv();

		console.log("🎬 Starting video rendering process...", {
			userId,
			title: validatedInput.title,
			clipCount: validatedInput.clips.length,
		});

		// 4. Render video composition using Remotion
		console.log("🎨 Rendering video composition with Remotion...");

		// Calculate duration based on clips - matching MultiVideoComposition logic
		const totalDuration = validatedInput.clips.reduce((total, clip) => {
			// Priority: 1. endTime-startTime, 2. database duration, 3. 8-second fallback
			let clipDuration = 8; // Default fallback

			if (clip.endTime && clip.startTime) {
				clipDuration = clip.endTime - clip.startTime;
			} else if (clip.duration) {
				clipDuration = clip.duration;
			}

			console.log(`📊 Clip "${clip.title}" duration: ${clipDuration}s`);
			return total + clipDuration;
		}, 0);

		// Create temporary directory for rendering
		const tempDir = path.join(
			os.tmpdir(),
			`video-render-${userId}-${Date.now()}`
		);
		fs.mkdirSync(tempDir, { recursive: true });

		let videoBuffer: Buffer;

		try {
			// Ensure videos directory exists for the symlink
			const videosDir = path.resolve(process.cwd(), "videos");
			if (!fs.existsSync(videosDir)) {
				fs.mkdirSync(videosDir, { recursive: true });
			}

			// Bundle Remotion project
			console.log("📦 Bundling Remotion project...");
			const bundleLocation = await bundle({
				entryPoint: path.resolve(process.cwd(), "src/remotion/index.ts"),
				publicDir: path.resolve(process.cwd(), "public"),
				webpackOverride: (config) => config,
			});

			const fps = 30;
			const durationInFrames = Math.floor(totalDuration * fps);

			console.log(
				`⏱️  Total duration: ${totalDuration}s (${durationInFrames} frames at ${fps}fps)`
			);
			console.log(
				`🎥 Clips data being sent to composition:`,
				JSON.stringify(
					validatedInput.clips.map((c) => ({
						title: c.title,
						videoUrl: c.videoUrl,
						startTime: c.startTime,
						endTime: c.endTime,
						duration: c.duration,
						clipDuration:
							c.endTime && c.startTime
								? c.endTime - c.startTime
								: c.duration
								? c.duration
								: 8,
					})),
					null,
					2
				)
			);

			// Get composition
			console.log("🔍 Getting composition...");
			const comps = await selectComposition({
				serveUrl: bundleLocation,
				id: "MultiVideoComposition",
				inputProps: {
					clips: validatedInput.clips,
					backgroundColor: "#000",
					transitionDuration: 1,
				},
			});

			if (!comps) {
				throw new Error("MultiVideoComposition not found");
			}

			console.log(
				`📋 Original composition duration: ${comps.durationInFrames} frames`
			);
			console.log(
				`📋 Overriding with calculated duration: ${durationInFrames} frames`
			);

			const outputPath = path.join(
				tempDir,
				`${validatedInput.title.replace(/[^a-zA-Z0-9]/g, "_")}.mp4`
			);

			// Render the composition
			console.log("🎬 Rendering composition...");
			await renderMedia({
				composition: comps, // Use composition as-is, duration will be calculated dynamically
				serveUrl: bundleLocation,
				outputLocation: outputPath,
				inputProps: {
					clips: validatedInput.clips,
					backgroundColor: "#000",
					transitionDuration: 1,
				},
				codec: "h264",
				imageFormat: "jpeg",
			});

			// Read the rendered video
			console.log("📖 Reading rendered video...");
			videoBuffer = fs.readFileSync(outputPath);

			console.log(
				`✅ Video rendered successfully! Size: ${(
					videoBuffer.length /
					1024 /
					1024
				).toFixed(2)} MB`
			);
		} catch (renderError) {
			console.error("❌ Video rendering failed:", renderError);
			// Clean up temp files on error
			fs.rmSync(tempDir, { recursive: true, force: true });
			return {
				success: false,
				error: `Video rendering failed: ${
					renderError instanceof Error ? renderError.message : "Unknown error"
				}`,
			};
		}

		// Clean up temp files
		fs.rmSync(tempDir, { recursive: true, force: true });

		// 5. Initialize GCP Storage
		const storage = new Storage({
			projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
			keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
		});

		const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET);

		// 6. Create user-specific folder path
		const userFolderPath = `videos/${userId}`;

		// 7. Ensure user folder exists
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
		}

		// 8. Generate unique filename
		const timestamp = Date.now();
		const sanitizedTitle = validatedInput.title.replace(/[^a-zA-Z0-9]/g, "_");
		const gcpFileName = `${userFolderPath}/${timestamp}-${sanitizedTitle}-composition.mp4`;

		console.log("☁️ Uploading to GCP:", gcpFileName);

		// 9. Upload file to GCP
		const gcpFile = bucket.file(gcpFileName);

		await gcpFile.save(videoBuffer, {
			metadata: {
				contentType: "video/mp4",
				metadata: {
					uploadedBy: userId,
					uploadedAt: new Date().toISOString(),
					title: validatedInput.title,
					listTitle: validatedInput.listTitle,
					compositionType: "multi-video",
					clipCount: String(validatedInput.clips.length),
					clipIds: JSON.stringify(validatedInput.clips.map((c) => c.id)),
				},
			},
		});

		// 10. Make file publicly accessible
		await gcpFile.makePublic();

		// 11. Generate public URL
		const publicUrl = `https://storage.googleapis.com/${gcpConfig.GOOGLE_CLOUD_BUCKET}/${gcpFileName}`;

		console.log("✅ Uploaded to GCP:", publicUrl);

		// 12. Connect to MongoDB and save video metadata
		await db();

		// Get the current maximum position for this user and list
		const maxPositionDoc = await Video.findOne(
			{ userId, listTitle: validatedInput.listTitle },
			{},
			{ sort: { position: -1 } }
		).lean();

		const nextPosition = maxPositionDoc ? maxPositionDoc.position + 1 : 0;

		// Create new video document
		const newVideo = await Video.create({
			userId,
			listTitle: validatedInput.listTitle,
			listDescription: validatedInput.listDescription,
			title: validatedInput.title,
			description: validatedInput.description,
			videoUrl: publicUrl,
			gcpFileName,
			gcpFolderPath: userFolderPath,
			originalFileName: `${sanitizedTitle}-composition.mp4`,
			fileSize: videoBuffer.length,
			contentType: "video/mp4",
			position: nextPosition,
			// Save the actual composition duration
			duration: Math.min(totalDuration, 480), // Cap at 8 minutes for performance
			// Composition metadata
			aiGenerated: false,
			generationType: "video-composition",
			generationSettings: {
				compositionType: "multi-video",
				clipCount: validatedInput.clips.length,
				totalDuration, // Store original total duration
				clips: validatedInput.clips.map((c) => ({
					id: c.id,
					title: c.title,
					transition: c.transition,
					duration: c.endTime && c.startTime ? c.endTime - c.startTime : 8,
				})),
			},
		});

		console.log("💾 Saved to MongoDB:", newVideo._id.toString());

		// 13. Revalidate relevant paths
		revalidatePath("/dashboard");
		revalidatePath(`/lists`);

		console.log("🎉 Video rendering complete!");

		return {
			success: true,
			videoId: newVideo._id.toString(),
			videoUrl: publicUrl,
		};
	} catch (error) {
		console.error("❌ Video rendering failed:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Failed to render video composition",
		};
	}
}

/**
 * Helper function to check rendering status
 * (For future implementation with Remotion Lambda)
 */
export async function checkRenderingStatus(_jobId: string) {
	const { userId } = await auth();
	if (!userId) {
		throw new Error("Unauthorized");
	}

	// TODO: Implement with Remotion Lambda status check
	// The _jobId parameter is prefixed with underscore to indicate it's currently unused
	// but will be used when Remotion Lambda integration is implemented
	return {
		status: "completed",
		progress: 100,
	};
}
