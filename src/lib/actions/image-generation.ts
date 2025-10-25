"use server"

import { auth } from "@clerk/nextjs/server"
import { fal } from "@fal-ai/client"
import { generateImageSchema, type GenerateImageInput } from "@/lib/validations/image-generation"
import type { ImageGenerationResult } from "@/types/image-generation"

export async function generateImageFromText(input: GenerateImageInput) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input
  const validatedInput = generateImageSchema.parse(input);

  // 3. Configure fal.ai client
  fal.config({
    credentials: process.env.FAL_KEY!
  });

  try {
    // 4. Submit to fal.ai FLUX.1 [dev]
    const result = await fal.subscribe<ImageGenerationResult>("fal-ai/flux/dev", {
      input: {
        prompt: validatedInput.prompt,
        image_size: validatedInput.image_size,
        num_inference_steps: validatedInput.num_inference_steps,
        guidance_scale: validatedInput.guidance_scale,
        num_images: validatedInput.num_images,
        enable_safety_checker: validatedInput.enable_safety_checker,
        seed: validatedInput.seed,
        output_format: validatedInput.output_format,
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          update.logs?.map((log) => log.message).forEach(console.log);
        }
      },
    });

    return { 
      success: true, 
      data: {
        images: result.data.images,
        seed: result.data.seed,
        timings: result.data.timings,
        has_nsfw_concepts: result.data.has_nsfw_concepts,
        requestId: result.requestId
      }
    };

  } catch (error) {
    console.error("Image generation failed:", error);
    throw new Error("Failed to generate image. Please try again.");
  }
}

// For queue-based generation (non-blocking)
export async function submitImageGeneration(input: GenerateImageInput) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const validatedInput = generateImageSchema.parse(input);

  // Configure fal.ai client
  fal.config({
    credentials: process.env.FAL_KEY!
  });

  try {
    // Submit to queue
    const { request_id } = await fal.queue.submit("fal-ai/flux/dev", {
      input: {
        prompt: validatedInput.prompt,
        image_size: validatedInput.image_size,
        num_inference_steps: validatedInput.num_inference_steps,
        guidance_scale: validatedInput.guidance_scale,
        num_images: validatedInput.num_images,
        enable_safety_checker: validatedInput.enable_safety_checker,
        seed: validatedInput.seed,
        output_format: validatedInput.output_format,
      },
      webhookUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/image-generation`,
    });

    return { 
      success: true, 
      data: { requestId: request_id } 
    };

  } catch (error) {
    console.error("Image generation submission failed:", error);
    throw new Error("Failed to submit image generation request");
  }
}

// Check queue status
export async function checkImageGenerationStatus(requestId: string) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Configure fal.ai client
  fal.config({
    credentials: process.env.FAL_KEY!
  });

  try {
    const status = await fal.queue.status("fal-ai/flux/dev", {
      requestId,
      logs: true
    });

    return {
      success: true,
      data: {
        status: status.status,
        queue_position: status.queue_position,
        logs: status.logs
      }
    };
  } catch (error) {
    console.error("Failed to check status:", error);
    throw new Error("Failed to check generation status");
  }
}

// Retrieve result from queue
export async function getImageGenerationResult(requestId: string) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Configure fal.ai client
  fal.config({
    credentials: process.env.FAL_KEY!
  });

  try {
    const result = await fal.queue.result<ImageGenerationResult>("fal-ai/flux/dev", {
      requestId
    });

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error("Failed to get result:", error);
    throw new Error("Failed to retrieve generation result");
  }
}

