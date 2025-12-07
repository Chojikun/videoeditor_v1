import StorytellingPage from "@/views/ai_generate/storytelling";
import { ProtectedRoute } from "@/components/billing/protected-route";
import { AppRouting } from "@/constanta/app_routing";

// Force dynamic rendering since this page uses authentication
export const dynamic = 'force-dynamic';

export default async function Storytelling() {
	// const { userId } = await auth();

	// if (!userId) {
	// 	redirect("/");
	// }

	return (
		<ProtectedRoute
			route={AppRouting.AI_GENERATE.STORYTELLING}
			featureName="AI Storytelling"
			featureDescription="Generate compelling stories from your ideas using AI. Available on all plans including Free.">
			<StorytellingPage />
		</ProtectedRoute>
	);
}
