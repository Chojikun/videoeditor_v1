import { INDEXES } from "@/db/social-media-schema";

export const AppRouting = {
	HOME: "/dashboard",
	AI_GENERATE: {
		STORYTELLING: "/ai-generate/storytelling",
		TEXT_TO_IMAGE: "/ai-generate/text-to-image",
		TEXT_TO_VIDEO: "/ai-generate/text-to-video",
		IMAGE_TO_VIDEO: "/ai-generate/image-to-video",
		VIDEO_STORY_CREATION: "/ai-generate/video-story",
	},
	PRICING: "/pricing",
	SETTINGS: {
		INDEX: "/settings",
		PROFILE: "/settings/profile",
		BILLING: "/settings/billing",
		SOCIAL_MEDIA: "/settings/social-media",
		SUBSCRIPTION: "/settings/subscription",
	},
};
