import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SimpleStoryForm } from "@/views/ai_generate/storytelling/components/simple-story-form";
import StorytellingPage from "@/views/ai_generate/storytelling";

export default async function Storytelling() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return <StorytellingPage />;
}
