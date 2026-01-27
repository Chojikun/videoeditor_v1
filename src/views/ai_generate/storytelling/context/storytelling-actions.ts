"use server";

import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { auth } from "@clerk/nextjs/server";
import {
	simpleStorySchema,
	type SimpleStoryInput,
} from "@/lib/validations/story-generation";
import { CreditRepository } from "@/repositories/credit-repository";

// Configure OpenAI model
const storyModel = openai("gpt-4o-mini"); // GPT-4o-mini for cost-effective story generation

/**
 * Generate a simple story from a text prompt
 * Uses Vercel AI SDK's generateText for free-form output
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

	try {
		// 4. Generate story using Vercel AI SDK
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

		await CreditRepository.deductCredits(userId, "storytelling", 1);

		return {
			success: true,
			data: {
				story: text,
			},
		};
	} catch (error) {
		console.error("Story generation failed:", error);
		throw new Error("Failed to generate story. Please try again.");
	}
}
