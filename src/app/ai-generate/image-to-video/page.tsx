import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ImageToVideoPage from "@/views/ai_generate/image_to_video";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function ImageToVideo() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<ProtectedRoute
			route="/image-to-video"
			featureName="AI Image-to-Video Generation"
			featureDescription="Animate your images into stunning videos using AI. Available on Basic plan and above.">
			<ImageToVideoPage />
		</ProtectedRoute>
	);
}
