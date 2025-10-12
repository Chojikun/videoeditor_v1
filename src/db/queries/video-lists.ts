import { db } from "@/db"
import { videosTable } from "@/db/schema"
import { eq, and, desc, sql, distinct } from "drizzle-orm"

// ✅ CORRECT: Query function for data retrieval - now gets unique lists from videos
export async function getUserVideoLists(userId: string) {
  try {
    return await db
      .select({
        listTitle: videosTable.listTitle,
        listDescription: videosTable.listDescription,
        createdAt: sql<Date>`MIN(${videosTable.createdAt})`.as('createdAt'),
        updatedAt: sql<Date>`MAX(${videosTable.updatedAt})`.as('updatedAt'),
        videoCount: sql<number>`count(${videosTable.id})`.as('videoCount'),
      })
      .from(videosTable)
      .where(eq(videosTable.userId, userId))
      .groupBy(videosTable.listTitle, videosTable.listDescription)
      .orderBy(desc(sql`MAX(${videosTable.updatedAt})`));
  } catch (error) {
    console.error('Database error in getUserVideoLists:', error);
    throw new Error('Failed to fetch video lists. Please check your database connection.');
  }
}

// ✅ CORRECT: Query function for single record - now gets videos by list title
export async function getVideoListByTitle(listTitle: string, userId: string) {
  try {
    const videos = await db
      .select()
      .from(videosTable)
      .where(
        and(
          eq(videosTable.listTitle, listTitle),
          eq(videosTable.userId, userId)
        )
      )
      .orderBy(videosTable.position);

    if (videos.length === 0) {
      return null;
    }

    // Return the list info from the first video
    return {
      listTitle: videos[0].listTitle,
      listDescription: videos[0].listDescription,
      videos: videos,
      createdAt: videos[0].createdAt,
      updatedAt: videos[0].updatedAt,
    };
  } catch (error) {
    console.error('Database error in getVideoListByTitle:', error);
    throw new Error('Failed to fetch video list. Please check your database connection.');
  }
}

// ✅ CORRECT: Mutation function for creating data - now creates a video with list info
export async function createVideoListRecord(data: {
  userId: string;
  title: string;
  description?: string;
}) {
  const [newVideo] = await db
    .insert(videosTable)
    .values({
      userId: data.userId,
      listTitle: data.title,
      listDescription: data.description,
      title: "Untitled Video", // Default video title
      position: 0,
    })
    .returning();

  return newVideo;
}

// ✅ CORRECT: Mutation function for updating data - now updates all videos in the list
export async function updateVideoListRecord(
  listTitle: string,
  userId: string,
  data: {
    title?: string;
    description?: string;
  }
) {
  const [updatedVideos] = await db
    .update(videosTable)
    .set({
      listTitle: data.title,
      listDescription: data.description,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(videosTable.listTitle, listTitle),
        eq(videosTable.userId, userId)
      )
    )
    .returning();

  return updatedVideos;
}

// ✅ CORRECT: Mutation function for deleting data - now deletes all videos in the list
export async function deleteVideoListRecord(listTitle: string, userId: string) {
  const [deletedVideos] = await db
    .delete(videosTable)
    .where(
      and(
        eq(videosTable.listTitle, listTitle),
        eq(videosTable.userId, userId)
      )
    )
    .returning();

  return deletedVideos;
}

// ✅ CORRECT: Ownership verification function - now checks by list title
export async function verifyVideoListOwnership(listTitle: string, userId: string): Promise<boolean> {
  const videos = await db
    .select({ id: videosTable.id })
    .from(videosTable)
    .where(
      and(
        eq(videosTable.listTitle, listTitle),
        eq(videosTable.userId, userId)
      )
    )
    .limit(1);

  return videos.length > 0;
}
