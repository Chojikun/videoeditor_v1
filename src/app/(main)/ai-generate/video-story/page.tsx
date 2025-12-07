import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";
import VideoStoryPage from "@/views/ai_generate/video_story";

// Force dynamic rendering since this page uses authentication
export const dynamic = 'force-dynamic';

export default async function VideoStory() {
	// const { userId } = await auth();

	// if (!userId) {
	// 	redirect("/");
	// }
	return (
		<ProtectedRoute
			route={AppRouting.AI_GENERATE.VIDEO_STORY_CREATION}
			featureName="Create Video Story"
			featureDescription="Generate multi-scene AI video stories from your creative prompts. Available on Growth plan and above.">
			<VideoStoryPage />
		</ProtectedRoute>
	);
}
