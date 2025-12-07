import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import TextToImagePage from "@/views/ai_generate/text_to_image";
import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";

// Force dynamic rendering since this page uses authentication
export const dynamic = 'force-dynamic';

export default async function TextToImage() {
	// const { userId } = await auth();

	// if (!userId) {
	// 	redirect("/");
	// }

	return (
		<ProtectedRoute
			route={AppRouting.AI_GENERATE.TEXT_TO_IMAGE}
			featureName="Text-to-Image Generation"
			featureDescription="Create stunning images from text descriptions using AI. Available on all plans including Free.">
			<TextToImagePage />
		</ProtectedRoute>
	);
}
