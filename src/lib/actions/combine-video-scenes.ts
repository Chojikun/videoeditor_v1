"use server"

/**
 * Server Action for Combining Video Scenes
 * 
 * Uses Remotion to combine multiple generated scenes into a single video
 * and uploads the result to GCP bucket
 */

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import path from "path"
import os from "os"
import fs from "fs"

// Types
export type VideoScene = {
  videoUrl: string
  prompt: string
  sceneNumber: number
}

export type CombineVideoScenesInput = {
  videoTitle: string
  scenes: VideoScene[]
  aspectRatio: '16:9' | '9:16' | '1:1'
  resolution: '720p' | '1080p'
}

export type CombineVideoScenesResult = {
  success: true
  combinedVideoUrl: string
  videoId?: string
  requestId: string
} | {
  success: false
  error: string
}

/**
 * Combine multiple video scenes into a single video using Remotion
 */
export async function combineVideoScenes(
  input: CombineVideoScenesInput
): Promise<CombineVideoScenesResult> {
  try {
    // 1. Authenticate user
    const { userId } = await auth()
    if (!userId) {
      throw new Error("Unauthorized")
    }

    console.log("🎬 Starting video combination with Remotion:", {
      userId,
      title: input.videoTitle,
      sceneCount: input.scenes.length,
    })

    // 2. Validate input
    if (!input.scenes || input.scenes.length === 0) {
      throw new Error("No scenes provided for combination")
    }

    // 3. Determine composition dimensions
    const { width, height } = getDimensions(input.aspectRatio, input.resolution)
    const fps = 30

    // 4. Calculate total duration (8 seconds per scene + 1 second transition)
    const totalDurationInSeconds = input.scenes.length * 8 + (input.scenes.length - 1) * 1
    const durationInFrames = Math.floor(totalDurationInSeconds * fps)

    console.log("📐 Video composition settings:", {
      width,
      height,
      fps,
      durationInFrames,
      aspectRatio: input.aspectRatio,
    })

    // 5. Dynamically import Remotion packages (server-side only)
    console.log("📦 Loading Remotion packages...")
    const { bundle } = await import("@remotion/bundler")
    const { renderMedia, selectComposition } = await import("@remotion/renderer")
    const { webpackOverride } = await import("@/remotion/webpack-override")

    // 6. Bundle Remotion project
    console.log("📦 Bundling Remotion project...")
    const bundleLocation = await bundle({
      entryPoint: path.resolve(process.cwd(), "src/remotion/index.ts"),
      webpackOverride,
    })

    console.log("✅ Bundle created at:", bundleLocation)

    // 7. Prepare composition props
    const compositionId = "MultiVideoComposition"
    const inputProps = {
      clips: input.scenes.map((scene) => ({
        id: `scene-${scene.sceneNumber}`,
        videoUrl: scene.videoUrl,
        title: scene.prompt,
        transition: 'fade' as const,
        textOverlay: scene.prompt,
      })),
      backgroundColor: '#000000',
      transitionDuration: 1,
    }

    // 8. Select composition
    console.log("🎭 Selecting composition...")
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps,
    })

    console.log("✅ Composition selected:", composition.id)

    // 9. Create output path in temp directory
    const tempDir = os.tmpdir()
    const outputFileName = `combined-${Date.now()}-${userId}.mp4`
    const outputPath = path.join(tempDir, outputFileName)

    console.log("🎥 Rendering video to:", outputPath)

    // 10. Render video with Remotion
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation: outputPath,
      inputProps,
      chromiumOptions: {
        // Optimize for server rendering
        headless: true,
        gl: 'swiftshader',
      },
      onProgress: ({ progress, renderedFrames, encodedFrames }) => {
        console.log(`🎬 Rendering progress: ${(progress * 100).toFixed(1)}% (${renderedFrames}/${composition.durationInFrames} frames rendered, ${encodedFrames} encoded)`)
      },
    })

    console.log("✅ Video rendering complete!")

    // 11. Read the rendered video file
    const videoBuffer = fs.readFileSync(outputPath)
    console.log("📥 Video file size:", videoBuffer.length, "bytes")

    // 12. Upload video buffer to GCP
    // We need to convert the File to a URL that GCP can download
    // For now, let's save it temporarily and provide a local path
    // Actually, uploadGeneratedVideoToGCP expects a URL, so we need a different approach
    
    // Create a temporary URL using a local file server or upload directly
    // For simplicity, let's upload the buffer directly to GCP
    
    console.log("☁️ Uploading combined video to GCP...")
    
    // Use a modified upload that accepts a buffer
    const gcpUploadResult = await uploadVideoBufferToGCP(
      videoBuffer,
      `${input.videoTitle} - Combined`,
      `Combined video story with ${input.scenes.length} scenes`,
      "AI Generated Video Stories",
      `Combined video story: ${input.videoTitle}`,
      {
        generationType: 'video-combination',
        generationPrompt: `Combined ${input.scenes.length} scenes`,
        generationSettings: {
          aspectRatio: input.aspectRatio,
          resolution: input.resolution,
          duration: `${totalDurationInSeconds}s`,
          sceneCount: input.scenes.length,
        },
        requestId: `combine-${Date.now()}`,
        scenes: input.scenes.map(s => ({
          sceneNumber: s.sceneNumber,
          prompt: s.prompt,
          videoUrl: s.videoUrl,
        })),
      }
    )

    // 14. Clean up temporary file
    try {
      fs.unlinkSync(outputPath)
      console.log("🗑️ Temporary file cleaned up")
    } catch (cleanupError) {
      console.warn("⚠️ Failed to clean up temporary file:", cleanupError)
    }

    // 15. Clean up bundle directory
    try {
      fs.rmSync(bundleLocation, { recursive: true, force: true })
      console.log("🗑️ Bundle directory cleaned up")
    } catch (bundleCleanupError) {
      console.warn("⚠️ Failed to clean up bundle directory:", bundleCleanupError)
    }

    if (!gcpUploadResult.success) {
      throw new Error(gcpUploadResult.error || "Failed to upload combined video to GCP")
    }

    // 16. Revalidate paths
    revalidatePath("/dashboard")
    revalidatePath("/create-video-story")

    console.log("✅ Video combination complete!", {
      videoUrl: gcpUploadResult.videoUrl,
      videoId: gcpUploadResult.videoId,
    })

    return {
      success: true,
      combinedVideoUrl: gcpUploadResult.videoUrl!,
      videoId: gcpUploadResult.videoId,
      requestId: `combine-${Date.now()}`,
    }

  } catch (error) {
    console.error("❌ Video combination failed:", error)
    
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to combine videos",
    }
  }
}

/**
 * Helper function to get video dimensions based on aspect ratio and resolution
 */
function getDimensions(aspectRatio: '16:9' | '9:16' | '1:1', resolution: '720p' | '1080p') {
  const isHD = resolution === '1080p'
  
  switch (aspectRatio) {
    case '16:9':
      return isHD ? { width: 1920, height: 1080 } : { width: 1280, height: 720 }
    case '9:16':
      return isHD ? { width: 1080, height: 1920 } : { width: 720, height: 1280 }
    case '1:1':
      return isHD ? { width: 1080, height: 1080 } : { width: 720, height: 720 }
  }
}

/**
 * Upload video buffer directly to GCP
 * This is a wrapper around the existing upload function
 */
async function uploadVideoBufferToGCP(
  videoBuffer: Buffer,
  title: string,
  description: string,
  listTitle: string,
  listDescription?: string,
  generationMetadata?: Record<string, unknown>
) {
  const { Storage } = await import('@google-cloud/storage')
  const { auth } = await import("@clerk/nextjs/server")
  const { db } = await import("@/db")
  const { Video } = await import("@/db/schema")
  
  try {
    // 1. Authenticate user
    const { userId } = await auth()
    if (!userId) {
      return { success: false as const, error: "Unauthorized" }
    }

    // 2. Validate GCP environment
    if (!process.env.GOOGLE_CLOUD_PROJECT_ID || !process.env.GOOGLE_APPLICATION_CREDENTIALS || !process.env.GOOGLE_CLOUD_BUCKET) {
      return { success: false as const, error: "GCP configuration is missing" }
    }

    // 3. Initialize GCP Storage
    const storage = new Storage({
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    })

    const bucket = storage.bucket(process.env.GOOGLE_CLOUD_BUCKET)

    // 4. Create user-specific folder path
    const userFolderPath = `videos/${userId}`
    
    // 5. Generate unique filename
    const timestamp = Date.now()
    const sanitizedTitle = title.replace(/[^a-zA-Z0-9]/g, '_')
    const gcpFileName = `${userFolderPath}/${timestamp}-${sanitizedTitle}.mp4`
    
    // 6. Upload file to GCP
    const gcpFile = bucket.file(gcpFileName)
    
    await gcpFile.save(videoBuffer, {
      metadata: {
        contentType: 'video/mp4',
        metadata: {
          uploadedBy: userId,
          uploadedAt: new Date().toISOString(),
          title,
          listTitle,
          source: 'remotion-combined',
        },
      },
    })

    // 7. Make file publicly accessible
    await gcpFile.makePublic()

    // 8. Generate public URL
    const publicUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_BUCKET}/${gcpFileName}`

    // 9. Connect to MongoDB and save video metadata
    await db()
    
    // Get the current maximum position for this user and list
    const maxPositionDoc = await Video.findOne(
      { userId, listTitle },
      {},
      { sort: { position: -1 } }
    ).lean()
    
    const nextPosition = maxPositionDoc ? maxPositionDoc.position + 1 : 0

    // Create new video document
    const newVideo = await Video.create({
      userId,
      title,
      description,
      listTitle,
      listDescription,
      videoUrl: publicUrl,
      gcpFileName,
      fileSize: videoBuffer.length,
      position: nextPosition,
      contentType: 'video/mp4',
      source: 'remotion-combined',
      generationMetadata: generationMetadata || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    console.log("✅ Video uploaded to GCP and saved to MongoDB:", {
      videoId: newVideo._id.toString(),
      url: publicUrl,
    })

    return {
      success: true as const,
      videoUrl: publicUrl,
      videoId: newVideo._id.toString(),
      fileName: gcpFileName,
      fileSize: videoBuffer.length,
    }

  } catch (error) {
    console.error("❌ GCP upload failed:", error)
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to upload to GCP",
    }
  }
}

