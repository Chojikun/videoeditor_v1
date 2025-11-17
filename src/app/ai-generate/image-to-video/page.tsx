import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ImageToVideoPage from "@/views/ai_generate/image_to_video";

export default async function ImageToVideo() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return <ImageToVideoPage />;
}
