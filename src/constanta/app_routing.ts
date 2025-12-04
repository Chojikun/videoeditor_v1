import { SCHEDULED_COLLECTIONS } from "@/db/scheduled-upload-schema";
import { INDEXES } from "@/db/social-media-schema";

export const AppRouting = {
	HOME: "/",
	AI_GENERATE: {
		STORYTELLING: "/ai-generate/storytelling",
		TEXT_TO_IMAGE: "/ai-generate/text-to-image",
		TEXT_TO_VIDEO: "/ai-generate/text-to-video",
		IMAGE_TO_VIDEO: "/ai-generate/image-to-video",
		VIDEO_STORY_CREATION: "/ai-generate/video-story",
	},
	PRICING: "/pricing",
	DASHBOARD: {
		INDEX: "/dashboard",
		SOCIAL_MEDIA: `/dashboard/social-media`,
		VIDEO_LIBRARY: `/dashboard/video-library`,
		IMAGE_LIBRARY: `/dashboard/image-library`,
		SCHEDULE_UPLOAD: `/dashboard/schedule-upload`,
	},
	// UPLOAD: "/upload",
	SETTINGS: {
		INDEX: "/settings",
		PROFILE: "/settings/profile",
		BILLING: "/settings/billing",
		SOCIAL_MEDIA: "/settings/social-media",
		SUBSCRIPTION: "/settings/subscription",
	},
};
