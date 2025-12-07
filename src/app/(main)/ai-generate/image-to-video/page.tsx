import ImageToVideoPage from "@/views/ai_generate/image_to_video";
import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";

// Force dynamic rendering since this page uses authentication
export const dynamic = 'force-dynamic';

export default async function ImageToVideo() {
	// const { userId } = await auth();

	// if (!userId) {
	// 	redirect("/");
	// }

	return (
		<ProtectedRoute
			route={AppRouting.AI_GENERATE.IMAGE_TO_VIDEO}
			featureName="AI Image-to-Video Generation"
			featureDescription="Animate your images into stunning videos using AI. Available on Basic plan and above.">
			<ImageToVideoPage />
		</ProtectedRoute>
	);
}
