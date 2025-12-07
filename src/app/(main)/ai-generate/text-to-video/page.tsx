import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";
import TextToVideoPage from "@/views/ai_generate/text_to_video";

// Force dynamic rendering since this page uses authentication
export const dynamic = 'force-dynamic';

export default function TextToVideo() {
	// const { userId } = await auth();

	// if (!userId) {
	// 	redirect("/");
	// }

	return (
		<ProtectedRoute
			route={AppRouting.AI_GENERATE.TEXT_TO_VIDEO}
			featureName="AI Text-to-Video Generation"
			featureDescription="Generate professional videos from text prompts using advanced AI technology. Available on Basic plan and above.">
			<TextToVideoPage />
		</ProtectedRoute>
	);
}
