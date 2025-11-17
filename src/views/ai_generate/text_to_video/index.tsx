import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { VideoGenerationClient } from "@/components/video-generation-client";
import { VideoGenerationErrorBoundary } from "@/views/ai_generate/video_story/components/video-error-boundary";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

export default async function TextToVideoPage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="">
				<div className="container mx-auto relative flex w-full flex-col items-start justify-start overflow-hidden">
					<BackgroundRippleEffect />
					<div className=" w-full mx-auto">
						<div className="py-20">
							<div className="flex justify-center text-center pb-8">
								<HoverBorderGradient
									containerClassName="rounded-full"
									as="button"
									className="dark:bg-black bg-white text-black dark:text-white flex items-center space-x-2">
									{/* <AceternityLogo /> */}
									<span>Text to Video - AI Generator</span>
								</HoverBorderGradient>
							</div>
							<h2 className="relative z-10 mx-auto max-w-7xl  text-center text-2xl font-bold text-neutral-800 md:text-4xl lg:text-7xl dark:text-neutral-100">
								Transform Text into Dynamic Videos with AI-Powered Generation
							</h2>
							<p className="relative z-10 mx-auto mt-4 max-w-3xl text-center text-neutral-800 dark:text-neutral-500">
								Effortlessly convert your text into captivating videos using our
								AI-driven text-to-video generator. Perfect for creators,
								marketers, and storytellers looking to bring their visuals to
								life.
							</p>
						</div>
					</div>
				</div>

				<div className="container mx-auto px-4 py-8">
					<VideoGenerationErrorBoundary>
						<VideoGenerationClient />
					</VideoGenerationErrorBoundary>
				</div>
			</div>
		</div>
	);
}
