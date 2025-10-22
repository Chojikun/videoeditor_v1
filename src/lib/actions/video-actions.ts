"use server"

import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { Video } from "@/db/schema"
import { revalidatePath } from "next/cache"

/**
 * Get a single video by ID with ownership verification
 */
export async function getVideoById(videoId: string) {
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

  return video;
}

/**
 * Get all videos for the current user (for selection in video editor)
 */
export async function getUserVideos() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db();

  const videos = await Video.find({ userId })
    .sort({ updatedAt: -1 })
    .lean();

  return videos;
}

/**
 * Get videos from a specific list
 */
export async function getVideosByListTitle(listTitle: string) {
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

  return videos;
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

