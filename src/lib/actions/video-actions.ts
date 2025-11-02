"use server"

import { auth } from "@clerk/nextjs/server"
import { db } from "@/db"
import { Video } from "@/db/schema"
import { revalidatePath } from "next/cache"
import type { SerializedVideo } from "@/types/video"
import type { FlattenMaps, LeanDocument } from "mongoose"
import type { IVideo } from "@/db/schema"

/**
 * Serialize a MongoDB video document to a plain object
 */
function serializeVideo(video: FlattenMaps<LeanDocument<IVideo>>): SerializedVideo {
  // Properly serialize generationSettings to remove MongoDB-specific fields like _id
  let serializedSettings = null;
  if (video.generationSettings) {
    const settings = video.generationSettings;
    // Create a plain object with only the fields we need, excluding MongoDB _id
    serializedSettings = {
      ...(settings.aspectRatio && { aspectRatio: settings.aspectRatio }),
      ...(settings.resolution && { resolution: settings.resolution }),
      ...(settings.duration && { duration: settings.duration }),
      ...(settings.generateAudio !== undefined && { generateAudio: settings.generateAudio }),
      ...(settings.enhancePrompt !== undefined && { enhancePrompt: settings.enhancePrompt }),
    };
    // If the object is empty, set to null
    if (Object.keys(serializedSettings).length === 0) {
      serializedSettings = null;
    }
  }

  return {
    id: video._id.toString(),
    userId: video.userId,
    listTitle: video.listTitle,
    listDescription: video.listDescription || null,
    title: video.title,
    description: video.description || null,
    position: video.position,
    videoUrl: video.videoUrl || null,
    gcpFileName: video.gcpFileName || null,
    gcpFolderPath: video.gcpFolderPath || null,
    originalFileName: video.originalFileName || null,
    fileSize: video.fileSize || null,
    contentType: video.contentType || null,
    thumbnailUrl: video.thumbnailUrl || null,
    duration: video.duration || null,
    aiGenerated: video.aiGenerated || false,
    generationType: video.generationType || null,
    generationPrompt: video.generationPrompt || null,
    generationSettings: serializedSettings,
    originalVideoUrl: video.originalVideoUrl || null,
    requestId: video.requestId || null,
    createdAt: video.createdAt.toISOString(),
    updatedAt: video.updatedAt.toISOString(),
  };
}

/**
 * Get a single video by ID with ownership verification
 */
export async function getVideoById(videoId: string): Promise<SerializedVideo> {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db();

  const video = await Video.findOne({
    _id: videoId,
    userId,
  }).lean();

  if (!video) {
    throw new Error("Video not found or access denied");
  }

  return serializeVideo(video);
}

/**
 * Get all videos for the current user (for selection in video editor)
 */
export async function getUserVideos(): Promise<SerializedVideo[]> {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db();

  const videos = await Video.find({ userId })
    .sort({ updatedAt: -1 })
    .lean();

  return videos.map(serializeVideo);
}

/**
 * Get videos from a specific list
 */
export async function getVideosByListTitle(listTitle: string): Promise<SerializedVideo[]> {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db();

  const videos = await Video.find({ 
    userId,
    listTitle,
  })
    .sort({ position: 1 })
    .lean();

  return videos.map(serializeVideo);
}

/**
 * Update video metadata
 */
export async function updateVideoMetadata(
  videoId: string,
  updates: {
    title?: string;
    description?: string;
  }
) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db();

  // Verify ownership
  const video = await Video.findOne({
    _id: videoId,
    userId,
  });

  if (!video) {
    throw new Error("Video not found or access denied");
  }

  // Update the video
  const updatedVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      ...updates,
      updatedAt: new Date(),
    },
    { new: true }
  ).lean();

  revalidatePath("/dashboard");
  revalidatePath(`/videos/${videoId}`);

  return updatedVideo;
}

/**
 * Create a new composite video from multiple clips
 */
export async function createCompositeVideo(input: {
  title: string;
  description?: string;
  listTitle: string;
  listDescription?: string;
  clipIds: string[];
}) {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db();

  // Verify all clips belong to the user
  const clips = await Video.find({
    _id: { $in: input.clipIds },
    userId,
  }).lean();

  if (clips.length !== input.clipIds.length) {
    throw new Error("Some clips not found or access denied");
  }

  // Get the current maximum position for this list
  const maxPositionDoc = await Video.findOne(
    { userId, listTitle: input.listTitle },
    {},
    { sort: { position: -1 } }
  ).lean();
  
  const nextPosition = maxPositionDoc ? maxPositionDoc.position + 1 : 0;

  // Create composite video metadata
  // Note: The actual video rendering would happen separately via Remotion
  const compositeVideo = await Video.create({
    userId,
    listTitle: input.listTitle,
    listDescription: input.listDescription,
    title: input.title,
    description: input.description,
    position: nextPosition,
    // Store clip references in description or a separate field
    aiGenerated: false,
    generationType: 'manual-upload',
    // Add custom field for composite info (you might want to extend the schema)
  });

  revalidatePath("/dashboard");

  return {
    success: true,
    video: compositeVideo,
  };
}

