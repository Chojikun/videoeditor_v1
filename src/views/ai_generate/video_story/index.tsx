import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { VideoStoryCreatorV2 } from "@/views/ai_generate/video_story/components/video-story-creator-v2";
import { VideoGenerationErrorBoundary } from "@/views/ai_generate/video_story/components/video-error-boundary";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { AppRouting } from "@/constanta/app_routing";

export default async function VideoStoryPage() {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	return (
		<div className="space-y-8">
			{/* Main Content */}
			<VideoGenerationErrorBoundary>
				<div className="container mx-auto">
					<div className="relative flex w-full flex-col items-start justify-start overflow-hidden">
						<BackgroundRippleEffect />
						<div className=" w-full mx-auto">
							<div className="py-20 px-4">
								<div className="flex justify-center text-center pb-8">
									<HoverBorderGradient
										containerClassName="rounded-full"
										as="button"
										className="dark:bg-black bg-white text-black dark:text-white flex items-center space-x-2">
										{/* <AceternityLogo /> */}
										<span>Video Story - AI Generator</span>
									</HoverBorderGradient>
								</div>
								<h2 className="relative z-10 mx-auto  text-center text-2xl font-bold text-neutral-800 md:text-4xl lg:text-7xl dark:text-neutral-100">
									Maximize Your Creativity with AI-Powered Video Storytelling
								</h2>
								<p className="relative z-10 mx-auto mt-4 max-w-4xl text-center md:text-lg text-neutral-800 dark:text-neutral-500">
									Transform your ideas into captivating multi-scene videos with
									our AI-driven video story generator. Perfect for creators,
									marketers, and storytellers looking to bring their visions to
									life.
								</p>
							</div>
						</div>
					</div>
					{/* <div className="flex items-center justify-between">
						<div className="flex items-center gap-4">
							<Link href={AppRouting.HOME}>
								<Button variant="outline" size="sm" className="gap-2">
									<ArrowLeftIcon className="h-4 w-4" />
									Back to Dashboard
								</Button>
							</Link>
						</div>
					</div> */}
					<div className="py-8">
						<VideoStoryCreatorV2 />
					</div>
				</div>
			</VideoGenerationErrorBoundary>
		</div>
	);
}
