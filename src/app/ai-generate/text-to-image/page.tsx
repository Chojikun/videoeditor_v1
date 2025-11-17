import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import TextToImagePage from "@/views/ai_generate/text_to_image";

export default async function TextToImage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return <TextToImagePage />;
}
