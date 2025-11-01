"use server"

import { auth } from "@clerk/nextjs/server"
import { Storage } from '@google-cloud/storage'
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { Image } from "@/db/image-schema"
import { validateGCPEnv } from "@/lib/env-validation"
import { z } from "zod"

// Validation schemas
const imageFileSchema = z.object({
  name: z.string().min(1, "Filename is required"),
  size: z.number()
    .max(10 * 1024 * 1024, "Image size must be less than 10MB")
    .positive("File size must be positive"),
  type: z.string()
    .refine(
      (type) => ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'].includes(type),
      "File must be an image (JPEG, PNG, GIF, or WebP)"
    ),
})

const imageUploadSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
})

// Action result type
export type ImageUploadResult = {
  success: true;
  imageUrl: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  imageId: string;
} | {
  success: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Uploads an image file to Google Cloud Storage and saves metadata to MongoDB
 */
export async function uploadImageToGCP(formData: FormData): Promise<ImageUploadResult> {
  try {
    // 1. Authenticate user
    const { userId } = await auth()
    if (!userId) {
      return { success: false, error: "Unauthorized" }
    }

    // 2. Validate GCP environment
    const gcpConfig = validateGCPEnv()

    // 3. Extract and validate form data
    const file = formData.get('image') as File
    const title = formData.get('title') as string
    const description = formData.get('description') as string || undefined

    if (!file) {
      return { success: false, error: "No image file provided" }
    }

    // Validate file
    const fileValidation = imageFileSchema.safeParse({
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
    const dataValidation = imageUploadSchema.safeParse({
      title,
      description,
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

    // 5. Create user-specific folder path for images
    const userFolderPath = `images/${userId}`
    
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
        },
      },
    })

    // 9. Make file publicly accessible
    await gcpFile.makePublic()

    // 10. Generate public URL
    const publicUrl = `https://storage.googleapis.com/${gcpConfig.GOOGLE_CLOUD_BUCKET}/${gcpFileName}`

    // 11. Connect to MongoDB and save image metadata
    await db()
    
    // Create new image document
    const newImage = await Image.create({
      userId,
      originalFileName: file.name,
      imageUrl: publicUrl,
      gcpFileName,
      gcpFolderPath: userFolderPath,
      fileSize: file.size,
      contentType: file.type,
      title: validatedData.title,
      description: validatedData.description,
    })

    // 12. Revalidate relevant paths
    revalidatePath("/dashboard")
    revalidatePath("/image-lists")

    return {
      success: true,
      imageUrl: publicUrl,
      fileName: gcpFileName,
      fileSize: file.size,
      contentType: file.type,
      imageId: newImage._id.toString(),
    }

  } catch (error) {
    console.error('GCP image upload failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload image to GCP"
    }
  }
}

/**
 * Get all images for the authenticated user
 */
export async function getUserImages() {
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  await db()

  const images = await Image.find({ userId })
    .sort({ createdAt: -1 })
    .lean()
    .exec()

  return images
}

/**
 * Deletes an image from both GCP storage and MongoDB
 */
export async function deleteImageFromGCP(imageId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { userId } = await auth()
    if (!userId) {
      return { success: false, error: "Unauthorized" }
    }

    // Connect to database
    await db()

    // Get image details and verify ownership
    const image = await Image.findOne({
      _id: imageId,
      userId,
    }).lean()

    if (!image) {
      return { success: false, error: "Image not found or access denied" }
    }

    // Delete from GCP if gcpFileName exists
    if (image.gcpFileName) {
      const gcpConfig = validateGCPEnv()
      const storage = new Storage({
        projectId: gcpConfig.GOOGLE_CLOUD_PROJECT_ID,
        keyFilename: gcpConfig.GOOGLE_APPLICATION_CREDENTIALS,
      })

      const bucket = storage.bucket(gcpConfig.GOOGLE_CLOUD_BUCKET)
      await bucket.file(image.gcpFileName).delete()
    }

    // Delete from database
    await Image.findByIdAndDelete(imageId)

    revalidatePath("/dashboard")
    revalidatePath("/image-lists")

    return { success: true }
  } catch (error) {
    console.error('Error deleting image:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete image"
    }
  }
}

