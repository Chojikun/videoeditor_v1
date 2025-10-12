"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { 
  createVideoListSchema,
  updateVideoListSchema,
  deleteVideoListSchema,
  type CreateVideoListInput,
  type UpdateVideoListInput,
  type DeleteVideoListInput 
} from "@/lib/validations";
import { 
  createVideoListRecord, 
  updateVideoListRecord, 
  deleteVideoListRecord, 
  verifyVideoListOwnership,
  getUserVideoLists
} from "@/db/queries/video-lists";

export async function createVideoList(input: CreateVideoListInput) {
  // 1. Authenticate user
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input with Zod
  const validatedInput = createVideoListSchema.parse(input);

  // 3. Use query function for database operation - now creates a video with list info
  const newVideo = await createVideoListRecord({
    userId,
    title: validatedInput.title,
    description: validatedInput.description,
  });

  // 4. Revalidate affected paths
  revalidatePath("/dashboard");
  
  return { success: true, data: newVideo };
}

export async function updateVideoList(input: UpdateVideoListInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Validate input
  const validatedInput = updateVideoListSchema.parse(input);

  // For the new schema, we need to get the list title first
  // This is a simplified approach - in practice you might want to pass listTitle in the input
  const existingLists = await getUserVideoLists(userId);
  const targetList = existingLists.find(list => list.listTitle === validatedInput.title);
  
  if (!targetList) {
    throw new Error("Video list not found or access denied");
  }

  // Use query function for update - now updates all videos in the list
  const updatedVideos = await updateVideoListRecord(
    targetList.listTitle,
    userId,
    {
      title: validatedInput.title,
      description: validatedInput.description,
    }
  );

  revalidatePath("/dashboard");
  revalidatePath(`/lists/${encodeURIComponent(targetList.listTitle)}`);
  
  return { success: true, data: updatedVideos };
}

export async function deleteVideoList(input: DeleteVideoListInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validatedInput = deleteVideoListSchema.parse(input);

  // For the new schema, we need to get the list title first
  const existingLists = await getUserVideoLists(userId);
  const targetList = existingLists.find(list => list.listTitle === validatedInput.title);
  
  if (!targetList) {
    throw new Error("Video list not found or access denied");
  }

  // Use query function for deletion - now deletes all videos in the list
  await deleteVideoListRecord(targetList.listTitle, userId);

  revalidatePath("/dashboard");
  
  return { success: true };
}
