import { db } from "@/db"
import { videosTable } from "@/db/schema"
import { eq, and, asc, sql } from "drizzle-orm"

// ✅ CORRECT: Get videos for a specific list (now by list title)
export async function getVideosByListTitle(listTitle: string, userId: string) {
  try {
    return await db
      .select({
        id: videosTable.id,
        title: videosTable.title,
        videoUrl: videosTable.videoUrl,
        thumbnailUrl: videosTable.thumbnailUrl,
        position: videosTable.position,
        duration: videosTable.duration,
        description: videosTable.description,
        listTitle: videosTable.listTitle,
        listDescription: videosTable.listDescription,
      })
      .from(videosTable)
      .where(
        and(
          eq(videosTable.listTitle, listTitle),
          eq(videosTable.userId, userId)
        )
      )
      .orderBy(asc(videosTable.position));
  } catch (error) {
    console.error('Database error in getVideosByListTitle:', error);
    throw new Error('Failed to fetch videos. Please check your database connection.');
  }
}

// ✅ CORRECT: Get single video with ownership verification
export async function getVideoById(videoId: number, userId: string) {
  try {
    const [video] = await db
      .select({
        id: videosTable.id,
        title: videosTable.title,
        videoUrl: videosTable.videoUrl,
        thumbnailUrl: videosTable.thumbnailUrl,
        position: videosTable.position,
        duration: videosTable.duration,
        description: videosTable.description,
        listTitle: videosTable.listTitle,
        listDescription: videosTable.listDescription,
      })
      .from(videosTable)
      .where(
        and(
          eq(videosTable.id, videoId),
          eq(videosTable.userId, userId)
        )
      );

    return video || null;
  } catch (error) {
    console.error('Database error in getVideoById:', error);
    throw new Error('Failed to fetch video. Please check your database connection.');
  }
}

// ✅ CORRECT: Create video record
export async function createVideoRecord(data: {
  userId: string;
  listTitle: string;
  listDescription?: string;
  title: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  position: number;
  duration?: number;
  description?: string;
}) {
  const [newVideo] = await db
    .insert(videosTable)
    .values(data)
    .returning();

  return newVideo;
}

// ✅ CORRECT: Update video record with ownership verification
export async function updateVideoRecord(
  videoId: number,
  userId: string,
  data: {
    title?: string;
    videoUrl?: string;
    thumbnailUrl?: string;
    position?: number;
    duration?: number;
    description?: string;
    listTitle?: string;
    listDescription?: string;
  }
) {
  const [updatedVideo] = await db
    .update(videosTable)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(videosTable.id, videoId),
        eq(videosTable.userId, userId)
      )
    )
    .returning();

  return updatedVideo;
}

// ✅ CORRECT: Delete video record with ownership verification
export async function deleteVideoRecord(videoId: number, userId: string) {
  const [deletedVideo] = await db
    .delete(videosTable)
    .where(
      and(
        eq(videosTable.id, videoId),
        eq(videosTable.userId, userId)
      )
    )
    .returning();

  return deletedVideo;
}

// ✅ CORRECT: Reorder videos with transaction
export async function reorderVideos(
  userId: string,
  updates: { id: number; position: number }[]
) {
  return await db.transaction(async (tx) => {
    for (const update of updates) {
      // Verify ownership directly
      const video = await tx
        .select({ id: videosTable.id })
        .from(videosTable)
        .where(
          and(
            eq(videosTable.id, update.id),
            eq(videosTable.userId, userId)
          )
        );

      if (video.length === 0) {
        throw new Error(`Video ${update.id} not found or access denied`);
      }

      await tx
        .update(videosTable)
        .set({ position: update.position, updatedAt: new Date() })
        .where(eq(videosTable.id, update.id));
    }
  });
}

// ✅ CORRECT: Verify video ownership
export async function verifyVideoOwnership(videoId: number, userId: string): Promise<boolean> {
  const video = await db
    .select({ id: videosTable.id })
    .from(videosTable)
    .where(
      and(
        eq(videosTable.id, videoId),
        eq(videosTable.userId, userId)
      )
    );

  return video.length > 0;
}

// ✅ CORRECT: Get all videos for a user across all lists
export async function getAllUserVideos(userId: string) {
  return await db
    .select({
      id: videosTable.id,
      title: videosTable.title,
      videoUrl: videosTable.videoUrl,
      thumbnailUrl: videosTable.thumbnailUrl,
      position: videosTable.position,
      duration: videosTable.duration,
      description: videosTable.description,
      listTitle: videosTable.listTitle,
      listDescription: videosTable.listDescription,
    })
    .from(videosTable)
    .where(eq(videosTable.userId, userId))
    .orderBy(asc(videosTable.position));
}
