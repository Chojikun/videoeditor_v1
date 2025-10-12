"use server"

import { fal } from "@fal-ai/client";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { 
  generateVideoSchema,
  generateImageToVideoSchema,
  type GenerateVideoInput,
  type GenerateImageToVideoInput,
  type VideoGenerationResult 
} from "@/lib/validations";

export async function generateVideoFromPrompt(input: GenerateVideoInput): Promise<VideoGenerationResult> {
  try {
    // 1. Authentication check
    const { userId } = await auth();
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // 2. Validate environment variables
    if (!process.env.FAL_KEY) {
      console.error("❌ FAL_KEY environment variable is missing");
      throw new Error("API configuration is missing. Please check your environment variables.");
    }

    // 3. Validate input with Zod
    const validatedInput = generateVideoSchema.parse(input);

    // 4. ALWAYS LOG the prompt as requested
    console.log("🎬 Video Generation Request:");
    console.log(`User ID: ${userId}`);
    console.log(`Prompt: ${validatedInput.prompt}`);
    console.log(`Settings:`, {
      aspect_ratio: validatedInput.aspect_ratio,
      duration: validatedInput.duration,
      resolution: validatedInput.resolution,
      negative_prompt: validatedInput.negative_prompt,
      enhance_prompt: validatedInput.enhance_prompt,
      auto_fix: validatedInput.auto_fix,
      generate_audio: validatedInput.generate_audio,
      seed: validatedInput.seed,
    });

    // 5. Configure fal.ai client with error handling
    fal.config({
      credentials: process.env.FAL_KEY
    });

    // 6. Call fal.ai API with enhanced error handling
    let result;
    try {
      result = await fal.subscribe("fal-ai/veo3/fast", {
        input: validatedInput,
        logs: true,
        onQueueUpdate: (update) => {
          if (update.status === "IN_PROGRESS") {
            console.log("📹 Video generation progress:", update.logs?.map((log) => log.message).join(", "));
          }
        },
      });
    } catch (apiError) {
      console.error("❌ fal.ai API error:", apiError);
      
      // Handle specific API errors
      if (apiError instanceof Error) {
        if (apiError.message.includes('401') || apiError.message.includes('unauthorized')) {
          throw new Error("Invalid API key. Please check your fal.ai credentials.");
        }
        if (apiError.message.includes('429') || apiError.message.includes('rate limit')) {
          throw new Error("Rate limit exceeded. Please try again in a few minutes.");
        }
        if (apiError.message.includes('402') || apiError.message.includes('quota')) {
          throw new Error("Insufficient credits. Please check your fal.ai account balance.");
        }
        if (apiError.message.includes('network') || apiError.message.includes('timeout')) {
          throw new Error("Network error. Please check your internet connection and try again.");
        }
      }
      
      throw new Error("Failed to connect to video generation service. Please try again.");
    }

    // 7. Validate API response
    if (!result || !result.data || !result.data.video || !result.data.video.url) {
      console.error("❌ Invalid API response:", result);
      throw new Error("Invalid response from video generation service.");
    }

    // 8. Log successful result
    console.log("✅ Video generation successful:", {
      requestId: result.requestId,
      videoUrl: result.data.video.url,
      userId,
      prompt: validatedInput.prompt
    });

    return { 
      success: true, 
      data: result.data, 
      requestId: result.requestId,
      videoUrl: result.data.video.url
    };

  } catch (error) {
    // 7. Log error with prompt for debugging
    console.error("❌ Video generation failed:", {
      error: error instanceof Error ? error.message : "Unknown error",
      prompt: input.prompt,
      userId: (await auth()).userId,
    });

    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: `Validation failed: ${error.issues.map((e) => e.message).join(", ")}`
      };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate video"
    };
  }
}

export async function generateVideoFromImage(input: GenerateImageToVideoInput): Promise<VideoGenerationResult> {
  try {
    // 1. Authentication check
    const { userId } = await auth();
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // 2. Validate environment variables
    if (!process.env.FAL_KEY) {
      console.error("❌ FAL_KEY environment variable is missing");
      throw new Error("API configuration is missing. Please check your environment variables.");
    }

    // 3. Validate input with Zod
    const validatedInput = generateImageToVideoSchema.parse(input);

    // 4. ALWAYS LOG the prompt as requested
    console.log("🎬 Image-to-Video Generation Request:");
    console.log(`User ID: ${userId}`);
    console.log(`Prompt: ${validatedInput.prompt}`);
    console.log(`Image URL type: ${validatedInput.imageUrl.startsWith('data:') ? 'data URL' : 'regular URL'}`);
    console.log(`Settings:`, {
      aspect_ratio: validatedInput.aspectRatio,
      duration: validatedInput.duration,
      resolution: validatedInput.resolution,
      generate_audio: validatedInput.generateAudio,
    });

    // 5. Configure fal.ai client
    fal.config({
      credentials: process.env.FAL_KEY
    });

    let imageUrl = validatedInput.imageUrl;

    // 6. Handle data URL by converting to Buffer and uploading to fal.ai storage
    if (validatedInput.imageUrl.startsWith('data:image/')) {
      console.log("📤 Converting data URL and uploading to fal.ai storage...");
      
      try {
        // Extract base64 data from data URL
        const [header, base64Data] = validatedInput.imageUrl.split(',');
        if (!base64Data) {
          throw new Error("Invalid data URL format");
        }
        
        // Get MIME type from header
        const mimeMatch = header.match(/data:([^;]+)/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        
        console.log("🔄 Converting base64 to buffer, MIME type:", mimeType);
        
        // Convert base64 to buffer
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Create Blob for fal.ai upload (File constructor may not be available server-side)
        const blob = new Blob([buffer], { type: mimeType });
        
        // Upload to fal.ai storage with enhanced error handling
        try {
          imageUrl = await fal.storage.upload(blob);
          console.log("✅ Image uploaded to fal.ai storage:", imageUrl);
        } catch (storageError) {
          console.error("❌ fal.ai storage upload failed:", storageError);
          throw new Error("Failed to upload image to cloud storage. Please check your image format and try again.");
        }
        
      } catch (uploadError) {
        console.error("❌ Failed to process image:", uploadError);
        if (uploadError instanceof Error && uploadError.message.includes("Invalid data URL")) {
          throw new Error("Invalid image format. Please select a valid image file.");
        }
        throw new Error("Failed to process image. Please try a different image file.");
      }
    }

    // 7. Prepare API input for fal.ai (ensure correct parameter mapping)
    const apiInput = {
      prompt: validatedInput.prompt,
      image_url: imageUrl,
      ...(validatedInput.aspectRatio !== 'auto' && { aspect_ratio: validatedInput.aspectRatio }),
      duration: '8s' as const, // Image-to-video only supports 8s
      generate_audio: validatedInput.generateAudio,
      resolution: validatedInput.resolution,
    };
    
    console.log("🎯 API Input being sent to fal.ai:", JSON.stringify(apiInput, null, 2));

    // 8. Call fal.ai API with enhanced error handling
    let result;
    try {
      result = await fal.subscribe("fal-ai/veo3/fast/image-to-video", {
        input: apiInput,
        logs: true,
        onQueueUpdate: (update) => {
          if (update.status === "IN_PROGRESS") {
            console.log("📹 Image-to-video generation progress:", update.logs?.map((log) => log.message).join(", "));
          }
        },
      });
    } catch (apiError) {
      console.error("❌ fal.ai image-to-video API error:", apiError);
      
      // Handle specific API errors
      if (apiError instanceof Error) {
        if (apiError.message.includes('401') || apiError.message.includes('unauthorized')) {
          throw new Error("Invalid API key. Please check your fal.ai credentials.");
        }
        if (apiError.message.includes('429') || apiError.message.includes('rate limit')) {
          throw new Error("Rate limit exceeded. Please try again in a few minutes.");
        }
        if (apiError.message.includes('402') || apiError.message.includes('quota')) {
          throw new Error("Insufficient credits. Please check your fal.ai account balance.");
        }
        if (apiError.message.includes('422') || apiError.message.includes('Unprocessable Entity')) {
          throw new Error("The image or prompt is not compatible. Please try a different image or modify your prompt.");
        }
        if (apiError.message.includes('network') || apiError.message.includes('timeout')) {
          throw new Error("Network error. Please check your internet connection and try again.");
        }
      }
      
      throw new Error("Failed to connect to video generation service. Please try again.");
    }

    // 9. Validate API response
    if (!result || !result.data || !result.data.video || !result.data.video.url) {
      console.error("❌ Invalid API response:", result);
      throw new Error("Invalid response from video generation service.");
    }

    // 10. Log successful result
    console.log("✅ Image-to-video generation successful:", {
      requestId: result.requestId,
      videoUrl: result.data.video.url,
      userId,
      prompt: validatedInput.prompt,
      originalImageUrl: validatedInput.imageUrl,
      uploadedImageUrl: imageUrl
    });

    return { 
      success: true, 
      data: result.data, 
      requestId: result.requestId,
      videoUrl: result.data.video.url
    };

  } catch (error) {
    // 8. Log error with prompt for debugging
    console.error("❌ Image-to-video generation failed:", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      prompt: input.prompt,
      imageUrl: input.imageUrl,
      userId: (await auth()).userId,
    });

    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: `Validation failed: ${error.issues.map((e) => e.message).join(", ")}`
      };
    }

    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('upload')) {
        return {
          success: false,
          error: "Failed to upload image. Please try a different image or check your internet connection."
        };
      }
      if (error.message.includes('quota') || error.message.includes('credits')) {
        return {
          success: false,
          error: "Insufficient credits for video generation. Please check your fal.ai account."
        };
      }
      if (error.message.includes('Unprocessable Entity')) {
        return {
          success: false,
          error: "The image format is not supported or the prompt is invalid. Please try a different image or modify your prompt."
        };
      }
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate video from image"
    };
  }
}
