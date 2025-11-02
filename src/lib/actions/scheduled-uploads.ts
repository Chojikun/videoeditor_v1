"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { 
  SCHEDULED_COLLECTIONS, 
  type ScheduledUpload, 
  type ScheduledUploadLog 
} from "@/db/scheduled-upload-schema";
import {
  createScheduledUploadSchema,
  updateScheduledUploadSchema,
  cancelScheduledUploadSchema,
  type CreateScheduledUploadInput,
  type UpdateScheduledUploadInput,
  type CancelScheduledUploadInput,
} from "@/lib/validations/scheduled-uploads";
import { ObjectId } from "mongodb";

/**
 * Create a new scheduled upload
 */
export async function createScheduledUpload(input: CreateScheduledUploadInput) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input
  const validatedInput = createScheduledUploadSchema.parse(input);

  // 3. Connect to MongoDB
  const { db } = await connectToDatabase();

  try {
    // 4. Create scheduled upload document
    const scheduledUpload: Omit<ScheduledUpload, "_id"> = {
      userId,
      videoId: validatedInput.videoId,
      videoTitle: validatedInput.videoTitle,
      videoUrl: validatedInput.videoUrl,
      thumbnailUrl: validatedInput.thumbnailUrl,
      scheduledDate: validatedInput.scheduledDate,
      timezone: validatedInput.timezone,
      platforms: validatedInput.platforms,
      status: "scheduled",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .insertOne(scheduledUpload as Omit<ScheduledUpload, "_id">);

    // 5. Create log entry
    const logEntry: Omit<ScheduledUploadLog, "_id"> = {
      scheduledUploadId: result.insertedId.toString(),
      userId,
      action: "created",
      message: `Scheduled upload created for ${validatedInput.videoTitle}`,
      metadata: {
        scheduledDate: validatedInput.scheduledDate,
        platforms: Object.keys(validatedInput.platforms).filter(
          (p) => validatedInput.platforms[p as keyof typeof validatedInput.platforms]?.enabled
        ),
      },
      timestamp: new Date(),
    };

    await db
      .collection<ScheduledUploadLog>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOAD_LOGS)
      .insertOne(logEntry as Omit<ScheduledUploadLog, "_id">);

    // 6. Revalidate paths
    revalidatePath("/schedule-upload");
    revalidatePath("/dashboard");

    return {
      success: true,
      data: {
        _id: result.insertedId.toString(),
        ...scheduledUpload,
      },
    };
  } catch (error) {
    console.error("Failed to create scheduled upload:", error);
    throw new Error("Failed to create scheduled upload");
  }
}

/**
 * Get all scheduled uploads for the authenticated user
 */
export async function getScheduledUploads(filters?: {
  status?: "scheduled" | "processing" | "completed" | "failed" | "cancelled";
}) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Connect to MongoDB
  const { db } = await connectToDatabase();

  try {
    // 3. Build query
    const query: { userId: string; status?: string } = { userId };
    
    if (filters?.status) {
      query.status = filters.status;
    }

    // 4. Fetch scheduled uploads
    const scheduledUploads = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .find(query)
      .sort({ scheduledDate: 1 }) // Oldest first
      .toArray();

    return {
      success: true,
      data: scheduledUploads.map((upload) => ({
        ...upload,
        _id: upload._id?.toString(),
      })),
    };
  } catch (error) {
    console.error("Failed to fetch scheduled uploads:", error);
    throw new Error("Failed to fetch scheduled uploads");
  }
}

/**
 * Update a scheduled upload
 */
export async function updateScheduledUpload(input: UpdateScheduledUploadInput) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input
  const validatedInput = updateScheduledUploadSchema.parse(input);

  // 3. Connect to MongoDB
  const { db } = await connectToDatabase();

  try {
    // 4. Verify ownership
    const existingUpload = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .findOne({
        _id: new ObjectId(validatedInput.scheduledUploadId),
        userId,
      });

    if (!existingUpload) {
      throw new Error("Scheduled upload not found or access denied");
    }

    // 5. Build update document
    const updateDoc: Partial<ScheduledUpload> = {
      updatedAt: new Date(),
    };

    if (validatedInput.scheduledDate) {
      updateDoc.scheduledDate = validatedInput.scheduledDate;
    }

    if (validatedInput.platforms) {
      updateDoc.platforms = validatedInput.platforms;
    }

    if (validatedInput.status) {
      updateDoc.status = validatedInput.status;
    }

    // 6. Update the scheduled upload
    const result = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .findOneAndUpdate(
        { _id: new ObjectId(validatedInput.scheduledUploadId) },
        { $set: updateDoc },
        { returnDocument: "after" }
      );

    // 7. Create log entry
    const logEntry: Omit<ScheduledUploadLog, "_id"> = {
      scheduledUploadId: validatedInput.scheduledUploadId,
      userId,
      action: "updated",
      message: `Scheduled upload updated`,
      metadata: updateDoc,
      timestamp: new Date(),
    };

    await db
      .collection<ScheduledUploadLog>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOAD_LOGS)
      .insertOne(logEntry as Omit<ScheduledUploadLog, "_id">);

    // 8. Revalidate paths
    revalidatePath("/schedule-upload");

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Failed to update scheduled upload:", error);
    throw new Error("Failed to update scheduled upload");
  }
}

/**
 * Cancel a scheduled upload
 */
export async function cancelScheduledUpload(input: CancelScheduledUploadInput) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input
  const validatedInput = cancelScheduledUploadSchema.parse(input);

  // 3. Connect to MongoDB
  const { db } = await connectToDatabase();

  try {
    // 4. Verify ownership
    const existingUpload = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .findOne({
        _id: new ObjectId(validatedInput.scheduledUploadId),
        userId,
      });

    if (!existingUpload) {
      throw new Error("Scheduled upload not found or access denied");
    }

    // 5. Update status to cancelled
    const result = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .findOneAndUpdate(
        { _id: new ObjectId(validatedInput.scheduledUploadId) },
        { 
          $set: { 
            status: "cancelled",
            updatedAt: new Date(),
          } 
        },
        { returnDocument: "after" }
      );

    // 6. Create log entry
    const logEntry: Omit<ScheduledUploadLog, "_id"> = {
      scheduledUploadId: validatedInput.scheduledUploadId,
      userId,
      action: "cancelled",
      message: `Scheduled upload cancelled for ${existingUpload.videoTitle}`,
      timestamp: new Date(),
    };

    await db
      .collection<ScheduledUploadLog>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOAD_LOGS)
      .insertOne(logEntry as Omit<ScheduledUploadLog, "_id">);

    // 7. Revalidate paths
    revalidatePath("/schedule-upload");

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Failed to cancel scheduled upload:", error);
    throw new Error("Failed to cancel scheduled upload");
  }
}

/**
 * Delete a scheduled upload permanently
 */
export async function deleteScheduledUpload(scheduledUploadId: string) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Connect to MongoDB
  const { db } = await connectToDatabase();

  try {
    // 3. Verify ownership and delete
    const result = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .findOneAndDelete({
        _id: new ObjectId(scheduledUploadId),
        userId,
      });

    if (!result) {
      throw new Error("Scheduled upload not found or access denied");
    }

    // 4. Create log entry
    const logEntry: Omit<ScheduledUploadLog, "_id"> = {
      scheduledUploadId,
      userId,
      action: "cancelled", // Use cancelled as action type
      message: `Scheduled upload deleted`,
      timestamp: new Date(),
    };

    await db
      .collection<ScheduledUploadLog>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOAD_LOGS)
      .insertOne(logEntry as Omit<ScheduledUploadLog, "_id">);

    // 5. Revalidate paths
    revalidatePath("/schedule-upload");

    return {
      success: true,
      message: "Scheduled upload deleted successfully",
    };
  } catch (error) {
    console.error("Failed to delete scheduled upload:", error);
    throw new Error("Failed to delete scheduled upload");
  }
}

/**
 * Get due scheduled uploads (for scheduler process)
 * This should only be called by the scheduler API route
 */
export async function getDueScheduledUploads() {
  // Connect to MongoDB
  const { db } = await connectToDatabase();

  try {
    const now = new Date();

    // Find all scheduled uploads that are due
    const dueUploads = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .find({
        status: "scheduled",
        scheduledDate: { $lte: now },
      })
      .toArray();

    return {
      success: true,
      data: dueUploads.map((upload) => ({
        ...upload,
        _id: upload._id?.toString(),
      })),
    };
  } catch (error) {
    console.error("Failed to fetch due scheduled uploads:", error);
    throw new Error("Failed to fetch due scheduled uploads");
  }
}
