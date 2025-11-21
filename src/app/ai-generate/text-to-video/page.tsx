import { ProtectedRoute } from "@/components/billing/protected-route";
import TextToVideoPage from "@/views/ai_generate/text_to_video";

export default function TextToVideo() {
	return (
		<ProtectedRoute
			route="/text-to-video"
			featureName="AI Text-to-Video Generation"
			featureDescription="Generate professional videos from text prompts using advanced AI technology. Available on Basic plan and above.">
			<TextToVideoPage />
		</ProtectedRoute>
	);
}
