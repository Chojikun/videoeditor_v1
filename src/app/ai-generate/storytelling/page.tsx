import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SimpleStoryForm } from "@/views/ai_generate/storytelling/components/simple-story-form";
import StorytellingPage from "@/views/ai_generate/storytelling";
import { ProtectedRoute } from "@/components/billing/protected-route";

export default async function Storytelling() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<ProtectedRoute
			route="/storytelling"
			featureName="AI Storytelling"
			featureDescription="Generate compelling stories from your ideas using AI. Available on all plans including Free.">
			<StorytellingPage />
		</ProtectedRoute>
	);
}
