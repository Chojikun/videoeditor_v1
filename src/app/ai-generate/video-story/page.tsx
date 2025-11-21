import { ProtectedRoute } from "@/components/billing/protected-route";
import VideoStoryPage from "@/views/ai_generate/video_story";

export default async function VideoStory() {
	return (
		<ProtectedRoute
			route="/video-story"
			featureName="Create Video Story"
			featureDescription="Generate multi-scene AI video stories from your creative prompts. Available on Growth plan and above.">
			<VideoStoryPage />
		</ProtectedRoute>
	);
}
