"use server"

import { fal } from "@fal-ai/client";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  generateVideoSchema,
  type GenerateVideoInput,
  type VideoGenerationResult,
} from "@/lib/validations";

// Configure fal client
fal.config({
  credentials: process.env.FAL_KEY
});

export async function generateVideo(input: GenerateVideoInput): Promise<VideoGenerationResult> {
  // 1. Authentication check
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input
  const validatedInput = generateVideoSchema.parse(input);

  try {
    // 3. Call fal.ai API
    const result = await fal.subscribe("fal-ai/veo3/fast", {
      input: validatedInput,
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          update.logs.map((log) => log.message).forEach(console.log);
        }
      },
    });

    // 4. TODO: Save to database when needed
    // You may want to add video metadata to your schema:
    // - prompt: validatedInput.prompt
    // - requestId: result.requestId
    // - aspectRatio: validatedInput.aspect_ratio
    // - duration: validatedInput.duration
    // - resolution: validatedInput.resolution
    // - generatedAt: new Date()
    
    // Revalidate relevant paths
    revalidatePath("/dashboard");

    return { 
      success: true as const, 
      data: result.data, 
      requestId: result.requestId,
      videoUrl: result.data.video.url 
    };
  } catch (error) {
    console.error("Video generation failed:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to generate video"
    };
  }
}

// Queue-based implementation for long-running requests
export async function submitVideoGeneration(input: GenerateVideoInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validatedInput = generateVideoSchema.parse(input);
  
  try {
    const { request_id } = await fal.queue.submit("fal-ai/veo3/fast", {
      input: validatedInput,
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/video-generation`,
    });

    return { success: true, requestId: request_id };
  } catch (error) {
    console.error("Video generation submission failed:", error);
    throw new Error("Failed to submit video generation request");
  }
}

export async function checkVideoGenerationStatus(requestId: string) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const status = await fal.queue.status("fal-ai/veo3/fast", {
      requestId,
      logs: true,
    });

    return { success: true, status };
  } catch (error) {
    console.error("Failed to check video generation status:", error);
    throw new Error("Failed to check generation status");
  }
}

export async function getVideoGenerationResult(requestId: string) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const result = await fal.queue.result("fal-ai/veo3/fast", {
      requestId,
    });

    return { success: true, result };
  } catch (error) {
    console.error("Failed to get video generation result:", error);
    throw new Error("Failed to get generation result");
  }
}
