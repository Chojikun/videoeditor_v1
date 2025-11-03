"use server"

import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { auth } from "@clerk/nextjs/server"
import { simpleStorySchema, type SimpleStoryInput } from "@/lib/validations/story-generation"
import { 
  startCreditOperation, 
  completeCreditOperation, 
  failCreditOperation 
} from "@/lib/utils/credit-operations"

// Configure OpenAI model
const storyModel = openai('gpt-4o-mini'); // GPT-4o-mini for cost-effective story generation

/**
 * Generate a simple story from a text prompt
 * Uses Vercel AI SDK's generateText for free-form output
 * Integrates with credit system - deducts 2 credits on successful generation
 */
export async function generateSimpleStory(input: SimpleStoryInput) {
  // 1. Authentication
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  // 2. Validate input
  const validatedInput = simpleStorySchema.parse(input);

  // 3. Validate environment variables
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key is not configured");
  }

  console.log("🎬 Generating AI Story:", {
    userId,
    prompt: validatedInput.prompt,
  });

  // 4. Start credit operation (creates pending record, checks balance)
  const operationResult = await startCreditOperation(
    'storytelling',
    '/storytelling',
    1,
    {
      promptLength: validatedInput.prompt.length,
      resourceType: 'story',
    }
  );

  if (!operationResult.success) {
    return {
      success: false,
      error: operationResult.error || "Insufficient credits",
    };
  }

  const operationId = operationResult.operationId!;

  try {
    // 5. Generate story using Vercel AI SDK
    const { text } = await generateText({
      model: storyModel,
      prompt: `Generate an engaging, creative story based on this prompt: "${validatedInput.prompt}"

Requirements:
- Create a complete, engaging story with a beginning, middle, and end
- Make it vivid and descriptive
- Include character details and emotional depth
- Write in a narrative style suitable for video adaptation
- Keep it between 200-400 words
- Make it compelling and visually interesting

Generate the story now:`,
    });

    console.log("✅ Story generated successfully:", {
      characterCount: text.length,
    });

    // 6. Complete credit operation (deduct credits on success)
    const completionResult = await completeCreditOperation(
      operationId,
      `story_${Date.now()}`, // resourceId
      undefined, // resourceUrl (stories don't have URLs)
      'story'
    );

    if (!completionResult.success) {
      console.error("Failed to complete credit operation:", completionResult.error);
      // Story was generated but credits weren't deducted - log for manual review
    }

    return {
      success: true,
      data: {
        story: text,
        creditsDeducted: completionResult.creditsDeducted,
        remainingCredits: completionResult.remainingCredits,
      },
    };

  } catch (error) {
    console.error("Story generation failed:", error);
    
    // 7. Mark operation as failed (NO credit deduction)
    await failCreditOperation(
      operationId,
      error instanceof Error ? error.message : "Generation failed"
    );

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate story. Please try again.",
    };
  }
}

