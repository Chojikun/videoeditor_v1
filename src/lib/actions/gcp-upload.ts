"use server"

import { auth } from "@clerk/nextjs/server"
import { Storage } from '@google-cloud/storage'
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { Video } from "@/db/schema"
import { validateGCPEnv } from "@/lib/env-validation"
import { videoUploadSchema, videoFileSchema, type VideoUploadInput } from "@/lib/validations"

// Action result type
export type UploadResult = {
  success: true;
  videoUrl: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  videoId: string;
} | {
  success: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Uploads a video file to Google Cloud Storage and saves metadata to MongoDB
 */
export async function uploadVideoToGCP(formData: FormData): Promise<UploadResult> {
  try {
    // 1. Authenticate user
    const { userId } = await auth()
    if (!userId) {
      return { success: false, error: "Unauthorized" }
    }

    // 2. Validate GCP environment
    const gcpConfig = validateGCPEnv()

    // 3. Extract and validate form data
    const file = formData.get('video') as File
    const title = formData.get('title') as string
    const description = formData.get('description') as string || undefined
    const listTitle = formData.get('listTitle') as string
    const listDescription = formData.get('listDescription') as string || undefined

    if (!file) {
      return { success: false, error: "No video file provided" }
    }

    // Validate file
    const fileValidation = videoFileSchema.safeParse({
      name: file.name,
      size: file.size,
      type: file.type,
    })

    if (!fileValidation.success) {
      return {
        success: false,
        error: "Invalid file",
        fieldErrors: fileValidation.error.flatten().fieldErrors,
      }
    }

    // Validate form data
    const dataValidation = videoUploadSchema.safeParse({
      title,
      description,
      listTitle,
      listDescription,
    })

    if (!dataValidation.success) {
      return {
        success: false,
        error: "Validation failed",
        fieldErrors: dataValidation.error.flatten().fieldErrors,
      }
    }

    const validatedData = dataValidation.data

    // 4. Initialize GCP Storage
    const storage = new Storage({
      projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
      keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
    })

    const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET)

    // 5. Create user-specific folder path
    const userFolderPath = `videos/${userId}`
    
    // 6. Ensure user folder exists by creating a .gitkeep file if needed
    try {
      const gitkeepFile = bucket.file(`${userFolderPath}/.gitkeep`)
      const [exists] = await gitkeepFile.exists()
      
      if (!exists) {
        await gitkeepFile.save('', {
          metadata: {
            contentType: 'text/plain',
            metadata: {
              createdBy: userId,
              purpose: 'folder-marker',
            },
          },
        })
      }
    } catch (error) {
      console.error('Error creating user folder:', error)
      // Continue with upload even if folder creation fails
    }

    // 7. Generate unique filename
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const sanitizedTitle = validatedData.title.replace(/[^a-zA-Z0-9]/g, '_')
    const gcpFileName = `${userFolderPath}/${timestamp}-${sanitizedTitle}.${fileExtension}`
    
    // 8. Upload file to GCP
    const fileBuffer = Buffer.from(await file.arrayBuffer())
    const gcpFile = bucket.file(gcpFileName)
    
    await gcpFile.save(fileBuffer, {
      metadata: {
        contentType: file.type,
        metadata: {
          originalName: file.name,
          uploadedBy: userId,
          uploadedAt: new Date().toISOString(),
          title: validatedData.title,
          listTitle: validatedData.listTitle,
        },
      },
    })

    // 9. Make file publicly accessible
    await gcpFile.makePublic()

    // 10. Generate public URL
    const publicUrl = `https://storage.googleapis.com/${gcpConfig.GOOGLE_CLOUD_BUCKET}/${gcpFileName}`

    // 11. Connect to MongoDB and save video metadata
    await db()
    
    // Get the current maximum position for this user and list
    const maxPositionDoc = await Video.findOne(
      { userId, listTitle: validatedData.listTitle },
      {},
      { sort: { position: -1 } }
    ).lean()
    
    const nextPosition = maxPositionDoc ? maxPositionDoc.position + 1 : 0

    // Create new video document
    const newVideo = await Video.create({
      userId,
      listTitle: validatedData.listTitle,
      listDescription: validatedData.listDescription,
      title: validatedData.title,
      description: validatedData.description,
      videoUrl: publicUrl,
      gcpFileName,
      gcpFolderPath: userFolderPath,
      originalFileName: file.name,
      fileSize: file.size,
      contentType: file.type,
      position: nextPosition,
    })

    // 12. Revalidate relevant paths
    revalidatePath("/dashboard")
    revalidatePath(`/lists`)

    return {
      success: true,
      videoUrl: publicUrl,
      fileName: gcpFileName,
      fileSize: file.size,
      contentType: file.type,
      videoId: newVideo._id.toString(),
    }

  } catch (error) {
    console.error('GCP upload failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload video to GCP"
    }
  }
}

/**
 * Deletes a video from both GCP storage and MongoDB
 */
export async function deleteVideoFromGCP(videoId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { userId } = await auth()
    if (!userId) {
      return { success: false, error: "Unauthorized" }
    }

    // Connect to database
    await db()

    // Get video details and verify ownership
    const video = await Video.findOne({
      _id: videoId,
      userId,
    }).lean()

    if (!video) {
      return { success: false, error: "Video not found or access denied" }
    }

    // Delete from GCP if gcpFileName exists
    if (video.gcpFileName) {
      const gcpConfig = validateGCPEnv()
      const storage = new Storage({
        projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
        keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
      })

      const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET)
      await bucket.file(video.gcpFileName).delete()
    }

    // Delete from database
    await Video.findByIdAndDelete(videoId)

    revalidatePath("/dashboard")
    revalidatePath(`/lists`)

    return { success: true }
  } catch (error) {
    console.error('Error deleting video:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete video"
    }
  }
}
