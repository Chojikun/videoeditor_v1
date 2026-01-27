/**
 * Credit costs for AI operations
 * Defines how many credits each operation consumes
 */
export const CREDIT_COSTS = {
	storytelling: 2, // /storytelling (2 credits)
	"text-to-image": 5, // /text-to-image (5 credits)
	"text-to-video": 10, // /generate (10 credits)
	"image-to-video": 10, // /gen-image-to-video (10 credits)
	"video-story-creation": 10, // /create-video-story (10 credits × scenes)
	"social-media": 5, // /social-media (5 credits)
	"upload-scheduler": 1, // /schedule-upload (1 credit)
	"video-edit": 1, // Video editor (1 credit per video)
} as const;

/**
 * Type for AI operation categories
 */
export type AICategory = keyof typeof CREDIT_COSTS;

/**
 * Get display name for operation categories
 * @param category - The AI category
 * @returns Human readable name for the category
 */
export function getOperationDisplayName(category: AICategory): string {
	const displayNames: Record<AICategory, string> = {
		storytelling: "AI Storytelling",
		"text-to-image": "Text to Image Generation",
		"text-to-video": "Text to Video Generation",
		"image-to-video": "Image to Video Generation",
		"video-story-creation": "Video Story Creation",
		"social-media": "Social Media Content",
		"upload-scheduler": "Upload Scheduler",
		"video-edit": "Video Editor",
	};

	return displayNames[category];
}

/**
 * Get credit cost for a specific operation
 * @param category - The AI operation category
 * @param multiplier - Multiplier for operations like video-story-creation
 * @returns Total credit cost
 */
export function getCreditCost(
	category: AICategory,
	multiplier: number = 1,
): number {
	return CREDIT_COSTS[category] * multiplier;
}

/**
 * Check if operation supports multipliers (like scenes in video stories)
 * @param category - The AI operation category
 * @returns Whether the operation supports multipliers
 */
export function supportsMultiplier(category: AICategory): boolean {
	return category === "video-story-creation";
}

/**
 * Get operation route path
 * @param category - The AI operation category
 * @returns The route path for the operation
 */
export function getOperationPath(category: AICategory): string {
	const paths: Record<AICategory, string> = {
		storytelling: "/storytelling",
		"text-to-image": "/text-to-image",
		"text-to-video": "/generate",
		"image-to-video": "/gen-image-to-video",
		"video-story-creation": "/create-video-story",
		"social-media": "/social-media",
		"upload-scheduler": "/schedule-upload",
		"video-edit": "/video-editor",
	};

	return paths[category];
}

/**
 * All available AI operation categories
 */
export const AI_CATEGORIES: AICategory[] = Object.keys(
	CREDIT_COSTS,
) as AICategory[];

/**
 * High cost operations (10+ credits)
 */
export const HIGH_COST_OPERATIONS: AICategory[] = [
	"text-to-video",
	"image-to-video",
	"video-story-creation",
];

/**
 * Low cost operations (≤5 credits)
 */
export const LOW_COST_OPERATIONS: AICategory[] = [
	"storytelling",
	"text-to-image",
	"social-media",
	"upload-scheduler",
	"video-edit",
];
